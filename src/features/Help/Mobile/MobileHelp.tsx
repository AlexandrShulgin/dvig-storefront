'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import styles from './MobileHelp.module.css'
import { HELP_SECTIONS, HelpCardData } from '../constants'

const CancelIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.5 7.5L7.50101 22.499M22.499 22.5L7.5 7.50106" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MenuLinesIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 5H8" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 12H4" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 19H12" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 4L10 8L6 12" stroke="#161C19" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15 18L9 12L15 6" stroke="#161C19" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MobileHelp = () => {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'Оплата': true,
  })
  const [selectedArticle, setSelectedArticle] = useState<HelpCardData | null>(null)

  const handleBack = () => {
    if (selectedArticle) {
      setSelectedArticle(null)
    } else {
      router.back()
    }
  }

  const toggleSection = (title: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [title]: !prev[title],
    }))
  }

  const handleSubItemClick = (card: HelpCardData, sectionTitle: string) => {
    setIsMenuOpen(false)
    setTimeout(() => {
      const sectionEl = document.getElementById(`help-section-${sectionTitle}`)
      if (sectionEl) {
        sectionEl.scrollIntoView({ behavior: 'smooth' })
      }
    }, 60)
  }

  if (selectedArticle) {
    return (
      <div className={styles.container}>
        <div className={styles.topBar}>
          <button className={styles.topBarBtn} onClick={handleBack} aria-label="Назад">
            <ChevronLeftIcon />
          </button>
          <h1 className={styles.topBarTitle}>{selectedArticle.title}</h1>
          <div className={styles.menuBtnWrapper} />
        </div>

        <div className={styles.articleContent}>
          <div className={styles.detailCard}>
            <p className={styles.articleText}>
              Вы можете заказать товары на сайте или в мобильном приложении.
            </p>
            <h2 className={styles.articleSubtitle}>Как сделать заказ</h2>
            <p className={styles.articleText}>
              Обратите внимание, если вы уже отправили заказ, в него нельзя внести изменения. Чтобы откорректировать товары или их количество, отмените заказ и оформите новый. Указывайте верные данные — имя, фамилию и адрес, — чтобы не возникало проблем с доставкой и получением заказа.
            </p>
            <p className={styles.articleText}>
              Будьте внимательны, заказывая продукты питания. Если у вас нет возможности принять товар в день доставки, мы не сможем привезти его повторно. В этом случае вам придётся оформить новый заказ.
            </p>
            
            <h2 className={styles.articleSubtitle}>Что-то пошло не так</h2>
            <p className={styles.articleText}>
              Если у вас возникли трудности или остались вопросы, напишите консультанту.
            </p>
            <p className={styles.articleText}>
              Все данные, представленные на сайте, носят сугубо информационный характер и не являются исчерпывающими. Для более подробной информации следует обращаться к менеджерам компании по указанным на сайте телефонам.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={`${styles.topBarBtn} ${styles.pageClose}`} onClick={handleBack} aria-label="Закрыть">
          <CancelIcon />
        </button>
        <h1 className={styles.topBarTitle}>Помощь</h1>
        <div className={styles.menuBtnWrapper}>
          <button 
            className={styles.topBarBtn} 
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Меню разделов"
          >
            <MenuLinesIcon />
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <div className={styles.menuContainer}>
          <h2 className={styles.menuTitle}>Меню</h2>
          <div className={styles.menuList}>
            {HELP_SECTIONS.map((section) => {
              const isExpanded = !!expandedSections[section.title]
              return (
                <div key={section.title}>
                  <button
                    type="button"
                    className={styles.menuItemRow}
                    onClick={() => toggleSection(section.title)}
                  >
                    <span className={`${styles.menuChevron} ${isExpanded ? styles.menuChevronExpanded : ''}`}>
                      <ChevronRightIcon />
                    </span>
                    <span className={styles.menuItemText}>{section.title}</span>
                  </button>

                  {isExpanded && (
                    <div className={styles.subMenuList}>
                      {section.cards.map((card) => (
                        <button
                          key={card.title}
                          type="button"
                          className={styles.subMenuItemRow}
                          onClick={() => handleSubItemClick(card, section.title)}
                        >
                          <span className={styles.subMenuItemText}>{card.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className={styles.content}>
          <Link href="/help/contacts" className={`${styles.card} ${styles.supportCard}`}>Контакты поддержки</Link>
          {HELP_SECTIONS.map((section) => (
            <div 
              key={section.title} 
              id={`help-section-${section.title}`} 
              className={styles.section}
            >
              <h2 className={styles.sectionTitle}>{section.title}</h2>
              <div className={styles.cardsList}>
                {section.cards.map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    className={styles.card}
                    onClick={() => setSelectedArticle(card)}
                  >
                    <span className={styles.cardTitle}>{card.title}</span>
                    <span className={styles.cardSubtitle}>{card.description}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MobileHelp
