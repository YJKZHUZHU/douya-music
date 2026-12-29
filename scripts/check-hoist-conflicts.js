#!/usr/bin/env node
/**
 * 检查 pnpm 的私有提升目录里，有没有会干扰 Next.js 服务端构建的依赖。
 *
 * 背景：pnpm 默认把依赖的副本提升到 node_modules/.pnpm/node_modules（umi 的插件体系需要它，
 * 所以不能整体关闭）。Next.js 14.1.x 的服务端构建解析依赖时会优先使用这个目录里的版本，
 * 找不到才回退到使用方自己声明的依赖。workspace 里这个目录是所有项目共用的，一旦别的项目
 * 带来了同名但不同版本的包，Next 应用的服务端渲染就会拿到错误的版本——而且只在服务端出错，
 * 表现是页面 500、`xxx is not a function` 之类，很难排查。
 *
 * 做法：对每个 Next 应用，找出“服务端会打包的代码”所依赖的包里，提升版本与所需版本不一致的
 * 包名；这些包名必须出现在 pnpm-workspace.yaml 的 hoistPattern 排除项里（`- '!包名'`）。
 *
 * 用法：pnpm check:hoist   —— 任何项目的依赖变动之后运行；有问题时退出码为 1。
 *       也可以把仓库目录作为参数传入（默认取本脚本所在的仓库）。
 */
const fs = require('fs')
const path = require('path')
const { builtinModules } = require('module')

const root = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..')
const pnpmDir = path.join(root, 'node_modules/.pnpm')
const hoistedDir = path.join(pnpmDir, 'node_modules')

if (!fs.existsSync(hoistedDir)) {
  console.error('没有找到 node_modules/.pnpm/node_modules，请先在仓库根目录执行 pnpm install。')
  process.exit(1)
}

// ---------- 工具 ----------
const packageNameOf = (spec) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0])
const isBuiltin = (name) => name.startsWith('node:') || builtinModules.includes(name)

/** 在某个 node_modules 目录里定位 <name>，返回它在 pnpm 存储里的目录名（含版本）；找不到返回 null */
function locateIn(modulesDir, name) {
  try {
    const dir = fs.realpathSync(path.join(modulesDir, name))
    const m = dir.match(/[\\/]\.pnpm[\\/]([^\\/]+)[\\/]node_modules[\\/]/)
    return m ? { entry: m[1], dir } : null
  } catch {
    return null // 不存在，或是悬空的链接
  }
}
const versionOf = (located) => located.entry.replace(/_.*$/, '')

function listSourceFiles(dir) {
  const out = []
  const walk = (d, depth) => {
    if (depth > 12 || out.length > 60000) return
    let entries
    try {
      entries = fs.readdirSync(d, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue
      const p = path.join(d, entry.name)
      if (entry.isDirectory()) walk(p, depth + 1)
      else if (/\.(m?js|cjs|tsx|ts)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) out.push(p)
    }
  }
  walk(dir, 0)
  return out
}

const IMPORT_RE = /(?:from\s*|require\s*\(\s*|import\s*\(\s*)["']([^"'./][^"']*)["']/g
/** 一批源文件里 import / require 的裸包名（不含相对路径、Node 内置模块、next 内部路径） */
function bareImports(files) {
  const names = new Set()
  for (const file of files) {
    let src
    try {
      if (fs.statSync(file).size > 3 * 1024 * 1024) continue
      src = fs.readFileSync(file, 'utf8')
    } catch {
      continue
    }
    for (const m of src.matchAll(IMPORT_RE)) {
      const name = packageNameOf(m[1])
      if (!isBuiltin(name) && !name.startsWith('next/') && !name.startsWith('next-')) names.add(name)
    }
  }
  return names
}

/** pnpm-workspace.yaml 里 `packages:` 下的各个目录（只认简单的 `- 目录名` 写法） */
function workspacePackageDirs(yaml) {
  const dirs = []
  let inPackages = false
  for (const raw of yaml.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue
    if (!/^\s/.test(raw)) inPackages = /^packages:\s*$/.test(raw)
    else if (inPackages) {
      const m = raw.match(/^\s+-\s*['"]?([^'"\s]+)['"]?\s*$/)
      if (m) dirs.push(m[1])
    }
  }
  return dirs
}

// ---------- 找出所有 Next 应用 ----------
const workspaceDirs = workspacePackageDirs(fs.readFileSync(path.join(root, 'pnpm-workspace.yaml'), 'utf8')).filter((d) =>
  fs.existsSync(path.join(root, d, 'package.json')),
)
if (!workspaceDirs.length) {
  console.error('没有从 pnpm-workspace.yaml 里读到任何子项目目录。')
  process.exit(1)
}
const nextApps = workspaceDirs.filter((d) => fs.existsSync(path.join(root, d, 'next.config.js')))
if (!nextApps.length) {
  console.log('workspace 里没有找到 Next.js 应用，无需检查。')
  process.exit(0)
}

// ---------- 每个应用：找出有风险的包名 ----------
const atRisk = new Map() // 包名 -> Set<说明>
for (const app of nextApps) {
  const appRoot = path.join(root, app)
  const pkg = JSON.parse(fs.readFileSync(path.join(appRoot, 'package.json'), 'utf8'))
  const directDeps = new Set(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.optionalDependencies }))
  const appModules = path.join(appRoot, 'node_modules')
  const transpiled = require(path.join(appRoot, 'next.config.js')).transpilePackages || []

  // 1) 应用自己的源码：它 import 的直接依赖
  const srcDir = ['src', 'app', 'pages', 'components'].map((d) => path.join(appRoot, d)).filter((d) => fs.existsSync(d))
  for (const name of bareImports(srcDir.flatMap(listSourceFiles))) {
    const needed = locateIn(appModules, name)
    const hoisted = locateIn(hoistedDir, name)
    if (needed && hoisted && versionOf(needed) !== versionOf(hoisted))
      add(atRisk, name, `${app} 自己依赖 ${versionOf(needed)}，提升的是 ${versionOf(hoisted)}`)
  }

  // 2) 被 webpack 打进服务端包的第三方代码：transpilePackages 里的包，以及它们 import 到的、
  //    不属于应用直接依赖的包（直接依赖在运行时由 Node 加载，其余的都会被打包）
  const queue = transpiled.map((n) => locateIn(appModules, n)).filter(Boolean)
  const scanned = new Set()
  while (queue.length) {
    const located = queue.shift()
    if (scanned.has(located.entry)) continue
    scanned.add(located.entry)
    const modulesDir = path.join(pnpmDir, located.entry, 'node_modules')
    for (const name of bareImports(listSourceFiles(located.dir))) {
      const needed = locateIn(modulesDir, name)
      const hoisted = locateIn(hoistedDir, name)
      if (needed && hoisted && versionOf(needed) !== versionOf(hoisted))
        add(atRisk, name, `${located.entry.replace(/_.*$/, '').replace('+', '/')} 依赖 ${versionOf(needed)}，提升的是 ${versionOf(hoisted)}`)
      if (!directDeps.has(name)) {
        const next = needed || hoisted
        if (next) queue.push(next)
      }
    }
  }
}
function add(map, name, why) {
  if (!map.has(name)) map.set(name, new Set())
  map.get(name).add(why)
}

// ---------- 与 pnpm-workspace.yaml 里 hoistPattern 的排除项对照 ----------
const excluded = new Set()
{
  let inHoistPattern = false
  for (const raw of fs.readFileSync(path.join(root, 'pnpm-workspace.yaml'), 'utf8').split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue
    if (!/^\s/.test(raw)) inHoistPattern = /^hoistPattern:\s*$/.test(raw)
    else if (inHoistPattern) {
      const m = raw.match(/^\s+-\s*['"]?([^'"\s]+)['"]?\s*$/)
      if (m && m[1].startsWith('!')) excluded.add(m[1].slice(1))
    }
  }
}

console.log(`Next 应用：${nextApps.join('、')}；hoistPattern 里的提升排除项：${excluded.size} 个`)
const names = [...atRisk.keys()].sort()
if (!names.length) {
  console.log('没有发现“提升版本与所需版本不一致”的依赖，没有问题。')
  process.exit(0)
}

// 能走到这里说明这些包此刻仍在提升目录里
console.log(`提升版本与所需版本不一致的依赖：${names.length} 个`)
for (const name of names) {
  console.log(`  ${name}`)
  for (const why of atRisk.get(name)) console.log(`            ${why}`)
}
const notListed = names.filter((n) => !excluded.has(n))
const listed = names.filter((n) => excluded.has(n))
if (notListed.length) {
  console.log(
    [
      '',
      `以上依赖中，${notListed.length} 个仍被提升，Next 的服务端构建可能因此用错版本：${notListed.join('、')}`,
      '请在 pnpm-workspace.yaml 的 hoistPattern 列表里为它们各加一行 `- \'!<包名>\'`，然后重新执行 pnpm install。',
    ].join('\n'),
  )
}
if (listed.length) {
  console.log(
    [
      '',
      `以下依赖已经在 hoistPattern 里排除，但 node_modules 里仍然被提升，说明改完 pnpm-workspace.yaml 后还没有重装：${listed.join('、')}`,
      '请重新执行 pnpm install。',
    ].join('\n'),
  )
}
if (notListed.length || listed.length) process.exit(1)
