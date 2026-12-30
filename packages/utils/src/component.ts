// 把属性挂到组件上（antd-mobile 生态常见模式，原 mobile utils/attachPropertiesToComponent.ts），
// 用法：const Card = attachPropertiesToComponent(_Card, { Skeleton })
export function attachPropertiesToComponent<C, P extends Record<string, any>>(
  component: C,
  properties: P
): C & P {
  const ret = component as any
  for (const key in properties) {
    if (properties.hasOwnProperty(key)) {
      ret[key] = properties[key]
    }
  }
  return ret
}
