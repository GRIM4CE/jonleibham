import styles from './HomeBlocks.module.css'

const HOMES = 250

export interface HomeBlocksProps {
  data: 'full' | 'split'
  label: string
}

export function HomeBlocks({ data, label }: HomeBlocksProps) {
  return (
    <div className={`${styles.blocks} ${styles[data]}`} role="img" aria-label={label}>
      {Array.from({ length: HOMES }, (_, index) => (
        <i key={index} />
      ))}
    </div>
  )
}
