import { frames } from './profile'
import portraits from './portraits.json'

export interface Asset {
  src: string
  srcSet?: string
  thumb: string
  width: number
  height: number
}

export const shots: Asset[] = portraits
if (shots.length !== frames.length) throw new Error('Expected eight portraits.')
