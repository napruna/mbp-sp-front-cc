import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import '../../styles/pages/legal/PrivacyPage.css'

export default function PrivacyPage() {
    const navigate = useNavigate()

    function handleBack() {
        navigate(-1)
    }

    return (
        <div className="privacy-page">
            <div className="privacy-header">
                <button
                    type="button"
                    className="privacy-back"
                    onClick={handleBack}
                    aria-label="뒤로가기"
                >
                    <ArrowLeft size={22} />
                </button>

                <h1 className="privacy-title">개인정보처리방침</h1>

                <button
                    type="button"
                    className="privacy-close"
                    onClick={handleBack}
                    aria-label="닫기"
                >
                    ✕
                </button>
            </div>

            <div className="privacy-content">
                <p className="privacy-intro">
                    (주)마운틴리더(이하 "회사")는 「개인정보 보호법」 제30조에 따라 다음과 같이
                    개인정보 처리방침을 수립·공개합니다.
                </p>

                <section>
                    <h2>제1조 (개인정보의 처리목적)</h2>
                    <p>
                        1. 회원 가입 및 관리: 본인 식별·인증, 회원자격 유지·관리, 서비스 부정
                        이용 방지, 각종 고지·통지
                    </p>
                    <p>
                        2. 참가권 중개 서비스: 이벤트 참가 신청·중개, 결제 및 정산, 참가 확인
                    </p>
                    <p>3. 고충 처리: 민원 접수·확인, 처리 결과 통보</p>
                </section>

                <section>
                    <h2>제2조 (수집하는 개인정보 항목)</h2>
                    <p>필수: 이름, 이메일, 비밀번호, 휴대폰번호</p>
                    <p>선택: 생년월일, 성별, 관심 종목</p>
                    <p>자동 수집: 접속 로그, IP 주소, 쿠키, 기기 정보</p>
                </section>

                <section>
                    <h2>제3조 (개인정보 보유 및 이용기간)</h2>
                    <p>① 회원 정보: 회원탈퇴 시까지</p>
                    <p>② 전자상거래 관련 기록:</p>
                    <ul>
                        <li>계약·청약철회·대금결제·공급기록: 5년</li>
                        <li>소비자 불만·분쟁 처리 기록: 3년</li>
                        <li>표시·광고 기록: 6개월</li>
                        <li>로그기록·접속지 추적자료: 3개월</li>
                    </ul>
                </section>

                <section>
                    <h2>제4조 (개인정보의 제3자 제공)</h2>
                    <p>
                        회사는 이벤트 참가 서비스 제공을 위해 참가자 동의를 받아 이벤트 호스트
                        (대회 주최자)에게 이름, 휴대폰번호, 생년월일, 성별을 제공할 수 있으며,
                        해당 이벤트 종료 후 3개월까지 보유합니다.
                    </p>
                </section>

                <section>
                    <h2>제5조 (개인정보처리의 위탁)</h2>
                    <p>
                        회사는 다음과 같이 개인정보 처리업무를 위탁합니다. 위탁업체 변경 시 본
                        방침을 통해 공개합니다.
                    </p>
                    <ul>
                        <li>결제 처리: [PG사명]</li>
                        <li>알림 발송: [알림 서비스명]</li>
                    </ul>
                </section>

                <section>
                    <h2>제6조 (정보주체의 권리)</h2>
                    <p>
                        회원은 언제든지 개인정보 열람, 정정, 삭제, 처리정지를 요구할 수 있으며,
                        회사는 지체 없이 조치합니다.
                    </p>
                </section>

                <section>
                    <h2>제7조 (개인정보의 파기)</h2>
                    <p>
                        회사는 보유 기간 경과 또는 처리목적 달성 시 지체 없이 개인정보를
                        파기합니다. 전자 파일은 복구 불가능하게 삭제하며, 종이 문서는
                        분쇄·소각합니다.
                    </p>
                </section>

                <section>
                    <h2>제8조 (개인정보의 안전성 확보조치)</h2>
                    <p>
                        관리적 조치(내부관리계획, 직원 교육), 기술적 조치(접근 권한 관리, 암호화,
                        보안프로그램), 물리적 조치(접근통제)를 시행합니다.
                    </p>
                </section>

                <section>
                    <h2>제9조 (개인정보 보호책임자)</h2>
                    <p>성명: 이종빈 / 직책: 대표이사</p>
                    <p>연락처: 02-939-4028 / munbakplay@gmail.com</p>
                </section>

                <section>
                    <h2>제10조 (권익침해 구제)</h2>
                    <p>개인정보 분쟁조정위원회: 1833-6972 (www.kopico.go.kr)</p>
                    <p>개인정보침해신고센터: 118 (privacy.kisa.or.kr)</p>
                    <p>대검찰청: 1301 / 경찰청: 182</p>
                </section>

                <section>
                    <h2>부칙</h2>
                    <p>본 개인정보처리방침은 2026년 3월 30일부터 적용됩니다.</p>
                </section>
            </div>
        </div>
    )
}