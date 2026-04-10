import { useEffect, useRef } from 'react'
import '../../styles/components/modals/KakaoAddressSearchModal.css'

export default function KakaoAddressSearchModal({ open, onClose, onComplete }) {
    const containerRef = useRef(null)

    useEffect(() => {
        if (!open) return
        if (!containerRef.current) return
        if (!window.daum || !window.daum.Postcode) {
            alert('주소 검색 스크립트를 불러오지 못했습니다. index.html을 확인해주세요.')
            return
        }

        containerRef.current.innerHTML = ''

        new window.daum.Postcode({
            oncomplete: function (data) {
                let extraAddress = ''

                if (data.addressType === 'R') {
                    if (data.bname && /[동|로|가]$/g.test(data.bname)) {
                        extraAddress += data.bname
                    }

                    if (data.buildingName && data.apartment === 'Y') {
                        extraAddress += extraAddress
                            ? `, ${data.buildingName}`
                            : data.buildingName
                    }
                }

                onComplete({
                    zonecode: data.zonecode || '',
                    address: data.address || '',
                    addressEnglish: data.addressEnglish || '',
                    buildingName: data.buildingName || '',
                    addressType: data.addressType || '',
                    bname: data.bname || '',
                    extraAddress,
                    sido: data.sido || '',
                    sigungu: data.sigungu || '',
                })
            },
            width: '100%',
            height: '100%',
        }).embed(containerRef.current, {
            autoClose: false,
        })
    }, [open, onComplete])

    if (!open) return null

    return (
        <div className="kakao-address-modal">
            <div className="kakao-address-modal__backdrop" onClick={onClose} />

            <div className="kakao-address-modal__panel" role="dialog" aria-modal="true">
                <div className="kakao-address-modal__header">
                    <h2>주소 검색</h2>
                    <button
                        type="button"
                        className="kakao-address-modal__close"
                        onClick={onClose}
                    >
                        닫기
                    </button>
                </div>

                <div className="kakao-address-modal__body">
                    <div ref={containerRef} className="kakao-address-modal__embed" />
                </div>
            </div>
        </div>
    )
}