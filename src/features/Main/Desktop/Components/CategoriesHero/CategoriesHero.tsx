'use client'

import React from 'react';
import styles from './CategoriesHero.module.css';
import Image from 'next/image';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/app/api/instance';
import { useAppStore } from '@/store/appStore';

interface TileData {
  title: string;
  img: string;
  href?: string;
  width: number;
  isAllCategories?: boolean;
  showTitle?: boolean;
}

interface ShowcaseTile {
  title: string;
  image_url: string;
  width: number;
  show_title: boolean;
}

interface CategoryShowcase {
  title: string;
  subtitle: string | null;
  offers_count_pending: boolean;
  categories: {
    rows: (ShowcaseTile & ({ type: 'link'; href: string } | { type: 'all_categories' }))[][];
  };
}

const artwork = new Map<string, [width: number, height: number, displayWidth: number, right: number, top: number]>([
  ['accessories', [213, 221, 100, -13, 27]],
  ['body', [316, 202, 141, -26, 27]],
  ['brakes', [230, 228, 101, -3, 26]],
  ['electrics', [228, 222, 105, -10, 24]],
  ['engine', [239, 226, 107, -5, 24]],
  ['lights', [250, 200, 111, -2, 36]],
  ['oils', [207, 230, 102, 6, 24]],
  ['suspension', [224, 240, 100, 0, 27]],
  ['tires', [243, 219, 114, -5, 23]],
  ['tools', [254, 252, 113, -9, 2]],
  ['transmission', [240, 186, 125, -22, 27]],
]);

function TileContent({ tile, priority }: { tile: TileData; priority: boolean }) {
  const asset = /^\/assets\/desk-tiles\/([a-z]+)\.png$/.exec(tile.img)?.[1];
  const placement = asset ? artwork.get(asset) : undefined;
  const icon = tile.isAllCategories && asset === 'all';
  let illustration: React.ReactNode;
  if (placement) {
    const [width, height, displayWidth, right, top] = placement;
    illustration = (
      <Image
        src={`/images/catalog/${asset}.png`}
        alt=""
        width={width}
        height={height}
        className={styles.cutout}
        style={{ width: `${100 * displayWidth / tile.width}%`, right: `${100 * right / tile.width}%`, top }}
        priority={priority}
      />
    );
  } else if (icon) {
    illustration = <span className={styles.categoriesIcon} aria-hidden="true"><i /><i /><i /><i /></span>;
  }

  if (illustration) {
    const wrap = asset === 'electrics' || asset === 'tools';
    return (
      <>
        {illustration}
        <span className={`${styles.tileTitle} ${wrap ? styles.wrappedTitle : ''}`}>{tile.title}</span>
      </>
    );
  }

  return (
    <>
      <Image
        src={tile.img}
        alt=""
        width={tile.width}
        height={100}
        className={tile.showTitle ? styles.tileIllustration : styles.tileImage}
        priority={priority}
      />
      {tile.showTitle && <span className={styles.tileTitle}>{tile.title}</span>}
    </>
  );
}

const ROW_1: TileData[] = [
  { title: 'Шины и диски', img: '/assets/desk-tiles/tires.png', href: '/catalog/shiny-i-diski', width: 208 },
  { title: 'Масла и смазки', img: '/assets/desk-tiles/oils.png', href: '/catalog/masla-i-smazki', width: 208 },
  { title: 'Двигатель', img: '/assets/desk-tiles/engine.png', href: '/catalog/dvigatel', width: 208 },
  { title: 'Электрика и электроника', img: '/assets/desk-tiles/electrics.png', href: '/catalog/elektrika-i-elektronika', width: 208 },
  { title: 'Тормозная система', img: '/assets/desk-tiles/brakes.png', href: '/catalog/tormoznaya-sistema', width: 208 },
  { title: 'Подвеска', img: '/assets/desk-tiles/suspension.png', href: '/catalog/podveska', width: 156 },
];

const ROW_2: TileData[] = [
  { title: 'Аксессуары', img: '/assets/desk-tiles/accessories.png', href: '/catalog/aksessuary', width: 156 },
  { title: 'Фары и освещение', img: '/assets/desk-tiles/lights.png', href: '/catalog/fary-i-osveshchenie', width: 208 },
  { title: 'Кузов', img: '/assets/desk-tiles/body.png', href: '/catalog/kuzov', width: 208 },
  { title: 'Трансмиссия', img: '/assets/desk-tiles/transmission.png', href: '/catalog/transmissiya', width: 208 },
  { title: 'Инструмент и оборудование', img: '/assets/desk-tiles/tools.png', href: '/catalog/instrument-i-oborudovanie', width: 208 },
  { title: 'Все категории', img: '/assets/desk-tiles/all.png', width: 208, isAllCategories: true },
];

const CategoriesHero: React.FC<{ cityId?: number }> = ({ cityId }) => {
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);
  const { data: showcase } = useQuery({
    queryKey: ['catalogCategoryShowcase', cityId],
    queryFn: async () => (await api.get<CategoryShowcase>('/catalog/category-showcase', { params: { city_id: cityId } })).data,
    staleTime: 60_000,
    refetchInterval: (query) => query.state.data?.offers_count_pending ? 5000 : false,
    retry: false,
  });

  const rows = showcase?.categories?.rows.map((row) => row.map((tile): TileData => ({
    title: tile.title,
    img: tile.image_url,
    href: tile.type === 'link' ? tile.href : undefined,
    width: tile.width,
    isAllCategories: tile.type === 'all_categories',
    showTitle: tile.show_title,
  }))) ?? [ROW_1, ROW_2];

  const renderTile = (tile: TileData, index: number, priority: boolean) => {
    const tileStyle = { flex: `${tile.width} 1 0px` };
    const content = <TileContent tile={tile} priority={priority} />;

    if (tile.isAllCategories) {
      return (
        <button
          key={index}
          type="button"
          className={styles.tile}
          style={tileStyle}
          onClick={toggleSidebar}
          aria-label={tile.title}
        >
          {content}
        </button>
      );
    }

    return (
      <Link key={index} href={tile.href || '/catalog'} className={styles.tile} style={tileStyle} aria-label={tile.title}>
        {content}
      </Link>
    );
  };

  return (
    <section className={styles.categoriesHero}>
      <h1 className={styles.title}>{showcase?.title ?? 'Здесь находят хорошие запчасти'}</h1>
      {showcase?.subtitle && <p className={styles.subtitle}>{showcase.subtitle}</p>}
      <div className={styles.tilesWrapper}>
        {rows.map((row, rowIndex) => (
          <div className={styles.tilesRow} key={rowIndex}>
            {row.map((tile, index) => renderTile(tile, index, rowIndex === 0 && index < 3))}
          </div>
        ))}
      </div>
    </section>
  );
};

export default CategoriesHero;
