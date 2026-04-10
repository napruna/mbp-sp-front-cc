import { useEffect, useState } from 'react'
import { ChevronUp } from 'lucide-react'
import '../../styles/components/common/ScrollTopButton.css'

export default function ScrollTopButton() {
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        function handleScroll() {
            setVisible(window.scrollY > 300)
        }

        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    function handleClick() {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    if (!visible) return null

    return (
        <button className="scroll-top-button" onClick={handleClick}>
            <ChevronUp size={20} />
        </button>
    )
}