interface LogoProps {
    size?: 'small' | 'large';
}

export function Logo({ size = 'small' }: LogoProps) {
    const isLarge = size === 'large';
    const boxSize = isLarge ? 38 : 30;
    const fontSize = isLarge ? 22 : 19;

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: isLarge ? 12 : 10 }}>
            <div
                style={{
                    width: boxSize,
                    height: boxSize,
                    borderRadius: isLarge ? 11 : 8,
                    background: 'linear-gradient(135deg, #28a745 0%, #1e7e34 100%)',
                    boxShadow: '0 4px 12px rgba(40, 167, 69, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <svg width={isLarge ? 20 : 16} height={isLarge ? 20 : 16} viewBox="0 0 24 24" fill="none">
                    <path
                        d="M21 12V17C21 19.2091 19.2091 21 17 21H7C4.79086 21 3 19.2091 3 17V7C3 4.79086 4.79086 3 7 3H14"
                        stroke="rgba(255, 255, 255, 0.55)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                    />
                    <path
                        d="M8.5 11.5L12 15L21 5.5"
                        stroke="#ffffff"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
            <span
                style={{
                    fontSize,
                    fontWeight: 800,
                    letterSpacing: '-0.6px',
                    color: '#1f2937',
                    lineHeight: 1,
                }}
            >
                Task<span style={{ color: '#28a745' }}>Mgr</span>
            </span>
        </div>
    );
}
