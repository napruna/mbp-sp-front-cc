export default function EventApplyCompleteActions({ actions = [] }) {
    if (!actions.length) return null

    return (
        <>
            {actions.map((action, index) => (
                <div className="section" key={`${action.label}-${index}`}>
                    <button
                        className={action.className}
                        onClick={action.onClick}
                    >
                        {action.label}
                    </button>
                </div>
            ))}
        </>
    )
}