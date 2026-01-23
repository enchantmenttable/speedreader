import { Minus, Plus } from 'lucide-react';

interface InlineSettingsProps {
    type: 'wpm' | 'chunk';
    value: number;
    onChange: (value: number) => void;
    isClosing?: boolean;
}

export function InlineSettings({ type, value, onChange, isClosing }: InlineSettingsProps) {
    const isWpm = type === 'wpm';
    const min = isWpm ? 50 : 1;
    const max = isWpm ? 1000 : 10;
    const step = isWpm ? 25 : 1;
    const label = isWpm ? 'Words per Minute' : 'Words per Chunk';

    const handleDecrement = () => {
        onChange(Math.max(min, value - step));
    };

    const handleIncrement = () => {
        onChange(Math.min(max, value + step));
    };

    return (
        <div className={`inline-settings inline-settings--${type} ${isClosing ? 'inline-settings--closing' : ''}`}>
            <div className="inline-settings-header">
                <span className="inline-settings-label">{label}</span>
            </div>

            <div className="inline-settings-controls">
                <button
                    className="inline-settings-btn"
                    onClick={handleDecrement}
                    disabled={value <= min}
                >
                    <Minus size={18} />
                </button>

                <input
                    type="number"
                    className="inline-settings-input"
                    value={value}
                    onChange={(e) => {
                        const newValue = parseInt(e.target.value) || min;
                        onChange(Math.max(min, Math.min(max, newValue)));
                    }}
                    min={min}
                    max={max}
                />

                <button
                    className="inline-settings-btn"
                    onClick={handleIncrement}
                    disabled={value >= max}
                >
                    <Plus size={18} />
                </button>
            </div>
        </div>
    );
}
