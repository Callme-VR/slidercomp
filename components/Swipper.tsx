'use client'

import React, { useRef, useEffect } from 'react'
import Core from 'smooothy'

// ------------------------------
// Data for each slide card
// ------------------------------
const slidesData = [
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", username: "@john_doe", color: '#FFFF00' },
  { text: "The only way to do great work is to love what you do.", username: "@jane_smith", color: '#55DB9C' },
  { text: "Believe you can and you're halfway there.", username: "@mike_wilson", color: '#E9CCFF' },
  { text: "It does not matter how slowly you go as long as you do not stop.", username: "@sarah_jones", color: '#FB4903' },
  { text: "Everything you've ever wanted is on the other side of fear.", username: "@alex_brown", color: '#FFFFFF' },
  { text: "The future belongs to those who believe in the beauty of their dreams.", username: "@emma_davis", color: '#4DA2FF' },
  { text: "In the middle of difficulty lies opportunity.", username: "@chris_taylor", color: '#E9CCFF' },
  { text: "The greatest glory in living lies not in never falling.", username: "@lisa_martin", color: '#FB4903' },
  { text: "Your time is limited, don't waste it living someone else's life.", username: "@david_lee", color: '#55DB9C' },
  { text: "The only impossible journey is the one you never begin.", username: "@amy_chen", color: '#FFB347' },
]

const Swiper = () => {

  // Reference to slider wrapper element
  const wrapperRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {

    const wrapper = wrapperRef.current
    if (!wrapper) return

    // Convert wrapper children to array of slides
    const slides = Array.from(wrapper.children) as HTMLDivElement[]

    // ----------------------------------------
    // Prevent text selection during dragging
    // ----------------------------------------
    const preventSelect = (e: Event) => e.preventDefault()

    wrapper.addEventListener('selectstart', preventSelect)

    wrapper.style.userSelect = 'none'
    wrapper.style.webkitUserSelect = 'none'
    wrapper.style.touchAction = 'pan-y'

    // ----------------------------------------
    // Initialize Smooothy slider engine
    // ----------------------------------------
    const slider = new Core(wrapper, {

      infinite: false, // disable infinite scrolling
      snap: false, // free scrolling
      variableWidth: true, // slide widths can vary
      lerpFactor: 0.02, // smoothing factor
      speedDecay: 0.97, // inertia slowdown
      bounceLimit: 0, // disable bounce

      // ----------------------------------------
      // Calculate offset for last slide
      // ----------------------------------------
      setOffset: ({ itemWidth, totalWidth }) => {

        const gap = window.innerWidth * 0.02

        const lastSlideOffset =
          (slidesData.length - 1) * (itemWidth + gap)

        return totalWidth - lastSlideOffset
      },

      // ----------------------------------------
      // Called every frame to update slide style
      // ----------------------------------------
      onUpdate: (instance: any) => {

        const vwOffset = window.innerWidth * 0.1

        slides.forEach((slide, i) => {

          const slideWidth = slide.offsetWidth

          // Calculate slide position
          const slideLeft = slide.offsetLeft + instance.current

          const bgColor = slidesData[i]?.color || "#fff"

          const isLast = i === slidesData.length - 1

          // ----------------------------------------
          // If slide moves past left side
          // apply rotation + scaling effect
          // ----------------------------------------
          if (slideLeft < 0 && !isLast) {

            const ratio = Math.min(
              1,
              Math.abs(slideLeft) / slideWidth
            )

            slide.style.cssText = `
              background-color: ${bgColor};
              border: 2px solid rgba(0,0,0,0.6);
              transform-origin: left 80%;
              transform:
                translateX(${instance.current + Math.abs(slideLeft) + ratio * vwOffset}px)
                rotate(${-15 * ratio}deg)
                scale(${1 - ratio * 0.4});
              position: relative;
              z-index: ${i + 1};
            `

          } else {

            // Default slide position
            slide.style.cssText = `
              background-color: ${bgColor};
              border: 2px solid rgba(0,0,0,0.6);
              transform: translateX(${instance.current}px);
              z-index: ${i + 1};
            `
          }

        })
      }
    })

    // ----------------------------------------
    // Momentum physics variables
    // ----------------------------------------
    let animId: number
    let wasDragging = false
    let momentum = 0

    const MOMENTUM_MULTIPLIER = 10
    const MOMENTUM_DECAY = 0.96

    // ----------------------------------------
    // Animation loop
    // ----------------------------------------
    function animate() {

      // Update slider physics
      slider.update()

      // Detect drag state
      if (slider.isDragging) {

        wasDragging = true
        momentum = 0

      } else if (wasDragging) {

        // Apply inertia when drag ends
        momentum = slider.speed * MOMENTUM_MULTIPLIER
        wasDragging = false
      }

      // Apply momentum movement
      if (Math.abs(momentum) > 0.5) {

        slider.target += momentum

        momentum *= MOMENTUM_DECAY

        // Clamp slider boundaries
        slider.target = Math.max(
          slider.maxScroll,
          Math.min(0, slider.target)
        )
      }

      // Continue animation loop
      animId = requestAnimationFrame(animate)
    }

    animate()

    // ----------------------------------------
    // Cleanup on component unmount
    // ----------------------------------------
    return () => {

      cancelAnimationFrame(animId)

      wrapper.removeEventListener(
        'selectstart',
        preventSelect
      )

      slider.destroy()
    }

  }, [])

  // ----------------------------------------
  // UI Layout
  // ----------------------------------------
  return (

    <div className="w-full h-screen flex items-center gap-[2vw]">

      {/* Left text section */}

      <div className="w-1/2 h-full flex flex-col items-start px-[4vw] justify-center">

        <h2 className="text-[14vw] uppercase leading-[.8] font-bold">
          STAR <br /> WAR
        </h2>

        <p className="text-[1.5vw] font-medium text-black/60 mt-[2vw] w-[60%]">
          A collection of wisdom from great minds to fuel your daily motivation
        </p>

      </div>


      {/* Slider section */}

      <div className="w-1/2 h-full overflow-hidden relative">

        <div
          ref={wrapperRef}
          className="flex h-full items-center will-change-transform"
        >

          {slidesData.map((slide, index) => (

            <div
              key={index}
              className={`shrink-0 pointer-events-none w-[30vw] h-[40vw] rounded-[2vw] flex flex-col justify-between p-[2vw] ${index < slidesData.length - 1 ? 'mr-[2vw]' : ''}`}
              style={{
                backgroundColor: slide.color,
                border: '2px solid rgba(0, 0, 0, 0.6)'
              }}
            >

              <p className="text-[2vw] font-medium leading-tight text-black">
                {slide.text}
              </p>

              <p className="text-[1.5vw] font-medium text-black/60">
                {slide.username}
              </p>

            </div>

          ))}

        </div>

      </div>

    </div>
  )
}

export default Swiper