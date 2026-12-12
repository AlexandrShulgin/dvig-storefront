import React from 'react';
import styles from './BrandGrid.module.css';
import Link from 'next/link';

import AudiIcon from '@/ui/IconsV2/Desktop/CarBrands/Audi';
import BmwIcon from '@/ui/IconsV2/Desktop/CarBrands/Bmw';
import CheryIcon from '@/ui/IconsV2/Desktop/CarBrands/Chery';
import ChevroletIcon from '@/ui/IconsV2/Desktop/CarBrands/Chevrolet';
import CitroenIcon from '@/ui/IconsV2/Desktop/CarBrands/Citroen';
import DaewooIcon from '@/ui/IconsV2/Desktop/CarBrands/Daewoo';
import FordIcon from '@/ui/IconsV2/Desktop/CarBrands/Ford';
import GazIcon from '@/ui/IconsV2/Desktop/CarBrands/Gaz';
import GeelyIcon from '@/ui/IconsV2/Desktop/CarBrands/Geely';
import HavalIcon from '@/ui/IconsV2/Desktop/CarBrands/Haval';
import HondaIcon from '@/ui/IconsV2/Desktop/CarBrands/Honda';
import HyundaiIcon from '@/ui/IconsV2/Desktop/CarBrands/Hyundai';
import KiaIcon from '@/ui/IconsV2/Desktop/CarBrands/Kia';
import LadaIcon from '@/ui/IconsV2/Desktop/CarBrands/Lada';
import LexusIcon from '@/ui/IconsV2/Desktop/CarBrands/Lexus';
import MazdaIcon from '@/ui/IconsV2/Desktop/CarBrands/Mazda';
import MercedesBenzIcon from '@/ui/IconsV2/Desktop/CarBrands/MercedesBenz';
import MitsubishiIcon from '@/ui/IconsV2/Desktop/CarBrands/Mitsubishi';
import MoskvichIcon from '@/ui/IconsV2/Desktop/CarBrands/Moskvich';
import NissanIcon from '@/ui/IconsV2/Desktop/CarBrands/Nissan';
import OpelIcon from '@/ui/IconsV2/Desktop/CarBrands/Opel';
import PeugeotIcon from '@/ui/IconsV2/Desktop/CarBrands/Peugeot';
import RenaultIcon from '@/ui/IconsV2/Desktop/CarBrands/Renault';
import SkodaIcon from '@/ui/IconsV2/Desktop/CarBrands/Skoda';
import SubaruIcon from '@/ui/IconsV2/Desktop/CarBrands/Subaru';
import SuzukiIcon from '@/ui/IconsV2/Desktop/CarBrands/Suzuki';
import ToyotaIcon from '@/ui/IconsV2/Desktop/CarBrands/Toyota';
import UazIcon from '@/ui/IconsV2/Desktop/CarBrands/Uaz';
import VolkswagenIcon from '@/ui/IconsV2/Desktop/CarBrands/Volkswagen';
import CatalogChevron from '@/ui/IconsV2/Desktop/CatalogChevron';

const BRANDS = [
  { name: 'Audi', Icon: AudiIcon },
  { name: 'Daewoo', Icon: DaewooIcon },
  { name: 'Honda', Icon: HondaIcon },
  { name: 'Mazda', Icon: MazdaIcon },
  { name: 'Opel', Icon: OpelIcon },
  { name: 'Suzuki', Icon: SuzukiIcon },

  { name: 'BMW', Icon: BmwIcon },
  { name: 'Ford', Icon: FordIcon },
  { name: 'Hyundai', Icon: HyundaiIcon },
  { name: 'Mercedes-Benz', Icon: MercedesBenzIcon },
  { name: 'Peugeot', Icon: PeugeotIcon },
  { name: 'Toyota', Icon: ToyotaIcon },

  { name: 'Chery', Icon: CheryIcon },
  { name: 'GAZ', Icon: GazIcon },
  { name: 'Kia', Icon: KiaIcon },
  { name: 'Mitsubishi', Icon: MitsubishiIcon },
  { name: 'Renault', Icon: RenaultIcon },
  { name: 'UAZ', Icon: UazIcon },

  { name: 'Chevrolet', Icon: ChevroletIcon },
  { name: 'Geely', Icon: GeelyIcon },
  { name: 'Lada', Icon: LadaIcon },
  { name: 'Moskvich', Icon: MoskvichIcon },
  { name: 'Skoda', Icon: SkodaIcon },
  { name: 'Volkswagen', Icon: VolkswagenIcon },

  { name: 'Citroen', Icon: CitroenIcon },
  { name: 'Haval', Icon: HavalIcon },
  { name: 'Lexus', Icon: LexusIcon },
  { name: 'Nissan', Icon: NissanIcon },
  { name: 'Subaru', Icon: SubaruIcon },
];

const BrandGrid: React.FC = () => {
  return (
    <section className={styles.brandGrid}>
      <div className={styles.tabs}>
        <button className={`${styles.tab} ${styles.active}`}>Все</button>
        <button className={styles.tab}>Иномарки</button>
        <button className={styles.tab}>Отечественные</button>
      </div>
      <div className={styles.grid}>
        {BRANDS.map((brand, index) => (
          <Link key={index} href={`/used/brand/${brand.name.toLowerCase()}`} className={styles.item}>
            <div className={styles.iconWrapper}>
              <brand.Icon />
            </div>
            <span className={styles.name}>{brand.name}</span>
          </Link>
        ))}
        <Link href="/used/brands" className={styles.item} style={{ gap: '4px' }}>
          <span className={styles.allBrands}>Все марки</span>
          <CatalogChevron color='#111827' />
        </Link>
      </div>
    </section>
  );
};

export default BrandGrid;
