'use client'

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import styles from './AuthPage.module.css';
import AuthMethodsModal from '../AuthMethodsModal/AuthMethodsModal';
import NumberPage from '../NumberPage/NumberPage';

interface AuthPageProps {
  isOpen: boolean;
}

const AuthPage = ({ isOpen }: AuthPageProps) => {
  const [isMethodsModalOpen, setIsMethodsModalOpen] = useState(false);
  const [isNumberPageOpen, setIsNumberPageOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [shouldRender, setShouldRender] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        setShouldRender(true);
        setIsClosing(false);
      }, 0);
    } else if (shouldRender) {
      setTimeout(() => setIsClosing(true), 0);
      const timer = setTimeout(() => {
        setIsClosing(false);
        setShouldRender(false);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  useEffect(() => {
    if (isOpen) {
      const originalHtmlOverflow = document.getElementsByTagName('html')[0].style.overflow
      document.getElementsByTagName('html')[0].style.overflow = 'hidden'

      return () => {
        document.getElementsByTagName('html')[0].style.overflow = originalHtmlOverflow
      }
    }
  }, [isOpen])

  if (!shouldRender) return null;

  const features = [
    {
      id: 'orders',
      title: 'Заказы',
      desc: 'Отслеживайте передвижение заказа',
      color: '#e6f1fc',
      icon: '/assets/imgs/orders.png',
    },
    {
      id: 'garage',
      title: 'Гараж',
      desc: 'Сохраняйте автомобили в гараже',
      color: '#eaf7ee',
      icon: '/assets/imgs/garage.png',
    },
    {
      id: 'bonuses',
      title: 'Бонусы',
      desc: 'Получайте бонусы с покупок',
      color: '#f0d3b6',
      icon: '/assets/imgs/bonuses.png',
    },
    {
      id: 'chat',
      title: 'Чат',
      desc: 'Общайтесь с продавцами в чате',
      color: '#fef2ec',
      icon: '/assets/imgs/chat.png',
    },
    {
      id: 'reviews',
      title: 'Отзывы',
      desc: 'Делитесь отзывами',
      color: '#f2f6fb',
      icon: '/assets/imgs/reviews.png',
    }
  ];

  return (
    <div className={`${styles.page} ${isClosing ? styles.closing : ''}`} style={{ zIndex: (isMethodsModalOpen || isNumberPageOpen) ? 1002 : 1000 }}>
      <h1 className={styles.title}>Войти в личный кабинет</h1>
      <p className={styles.subtitle}>Пользуйтесь всеми возможностями Двига</p>

      <div className={styles.featuresList}>
        {features.map((feature) => (
          <div key={feature.id} className={styles.featureItem}>
            <div className={styles.iconPlaceholder} style={{ background: feature.color }}>
              <Image src={feature.icon} alt={feature.title} className={styles.icon} width={40} height={40} />
            </div>
            <div className={styles.featureText}>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureDesc}>{feature.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.loginBtnWrapper}>
        <button
          className={styles.loginButton}
          onClick={() => setIsMethodsModalOpen(true)}
        >
          Войти
        </button>
      </div>

      <AuthMethodsModal
        isOpen={isMethodsModalOpen}
        onClose={() => setIsMethodsModalOpen(false)}
      />

      <NumberPage
        isOpen={isNumberPageOpen}
        onClose={() => setIsNumberPageOpen(false)}
      />
    </div>
  );
};

export default AuthPage;
