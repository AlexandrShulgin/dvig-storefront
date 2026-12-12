import React from 'react'
import Image from 'next/image'
import styles from './MobileTiles.module.css'

const tiles = [
  {
    img: '/assets/tiles/tile1.png',
    title: <div className={styles.tileTitle}>Запчасти<br />для ТО</div>
  },
  {
    img: '/assets/tiles/tile2.png',
    title: <div className={styles.tileTitle}>Двигатели в<br />сборе</div>
  },
  {
    img: '/assets/tiles/tile3.png',
    title: <div className={styles.tileTitle}>Шины и<br />диски</div>
  },
  {
    img: '/assets/tiles/tile4.png',
    title: <div className={styles.tileTitle}>Масла и<br />смазки</div>
  },
  {
    img: '/assets/tiles/tile5.png',
    title: <div className={styles.tileTitle}>Подвеска</div>
  },
]


const MobileTiles = () => {
  return (
    <div className={styles.tiles}>
      {tiles.map((tile, index) => (
        <div key={index} className={styles.tile}>
          <Image className={styles.tileImage} src={tile.img} alt="" width={100} height={100} unoptimized />
          {tile.title}
        </div>
      ))}
    </div>
  )
}

export default MobileTiles