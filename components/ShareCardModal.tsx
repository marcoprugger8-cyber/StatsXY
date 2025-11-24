import React, { useRef, useState, useEffect } from 'react';
import { DownloadIcon, InstagramIcon } from './icons';

interface ShareCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'match' | 'player' | 'fixture';
    data: any;
}

type AspectRatio = 'story' | 'post' | 'square' | 'landscape';

const FORMATS: Record<AspectRatio, { width: number; height: number; label: string; icon: React.ReactNode }> = {
    story: { width: 1080, height: 1920, label: 'Story (9:16)', icon: <div className="w-3 h-5 border border-current rounded-sm" /> },
    post: { width: 1080, height: 1350, label: 'Post (4:5)', icon: <div className="w-4 h-5 border border-current rounded-sm" /> },
    square: { width: 1080, height: 1080, label: 'Square (1:1)', icon: <div className="w-4 h-4 border border-current rounded-sm" /> },
    landscape: { width: 1920, height: 1080, label: 'Landscape (16:9)', icon: <div className="w-5 h-3 border border-current rounded-sm" /> },
};

// --- SVG HELPERS (Converted to Base64 Images for reliable html2canvas rendering) ---
const getShieldSvgUrl = (color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>`;
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};
const getTrophyIconUrl = (color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>`;
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};
const getBarChartIconUrl = (color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="20" y2="10" /><line x1="18" x2="18" y1="20" y2="4" /><line x1="6" x2="6" y1="20" y2="16" /></svg>`;
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};
const getZapIconUrl = (color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>`;
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};
const getCalendarIconUrl = (color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`;
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};
const getGlowSvgUrl = (color: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><defs><radialGradient id="g" cx="50%" cy="50%" r="50%" fx="50%" fy="50%"><stop offset="0%" stop-color="${color}" stop-opacity="1"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><rect width="500" height="500" fill="url(#g)" /></svg>`;
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};

export const ShareCardModal: React.FC<ShareCardModalProps> = ({ isOpen, onClose, type, data }) => {
    const captureRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const [format, setFormat] = useState<AspectRatio>(type === 'player' ? 'post' : 'story');
    const [scale, setScale] = useState(0.4); 

    useEffect(() => {
        if (isOpen) {
            setFormat(type === 'player' ? 'post' : 'story');
        }
    }, [isOpen, type]);

    useEffect(() => {
        if (!isOpen) return;

        const calculateScale = () => {
            if (containerRef.current) {
                const { clientWidth, clientHeight } = containerRef.current;
                const padding = 20; 
                const availableWidth = clientWidth - padding;
                const availableHeight = clientHeight - padding;
                const targetWidth = FORMATS[format].width;
                const targetHeight = FORMATS[format].height;
                const scaleW = availableWidth / targetWidth;
                const scaleH = availableHeight / targetHeight;
                setScale(Math.min(scaleW, scaleH));
            }
        };

        const timeout = setTimeout(calculateScale, 50);
        window.addEventListener('resize', calculateScale);
        return () => {
            clearTimeout(timeout);
            window.removeEventListener('resize', calculateScale);
        };
    }, [isOpen, format]);

    if (!isOpen) return null;

    const handleDownload = async () => {
        if (captureRef.current && (window as any).html2canvas) {
            setIsGenerating(true);
            try {
                await new Promise(resolve => setTimeout(resolve, 500));
                
                // Mobile layout fix configuration
                const canvas = await (window as any).html2canvas(captureRef.current, {
                    backgroundColor: '#020617',
                    scale: 2, // Higher scale for crisp text
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    width: FORMATS[format].width,
                    height: FORMATS[format].height,
                    windowWidth: FORMATS[format].width,
                    windowHeight: FORMATS[format].height,
                    // Critical fixes for mobile offset
                    scrollX: 0,
                    scrollY: 0,
                    x: 0,
                    y: 0,
                    onclone: (documentClone: Document) => {
                        // Force the cloned element to be properly positioned in the virtual view
                        const el = documentClone.querySelector('[data-html2canvas-capture]') as HTMLElement;
                        if (el) {
                            el.style.transform = 'none';
                            el.style.position = 'fixed';
                            el.style.top = '0';
                            el.style.left = '0';
                            el.style.margin = '0';
                            // Ensure visibility in capture
                            el.style.visibility = 'visible';
                        }
                    }
                });
                
                const image = canvas.toDataURL("image/png", 1.0);
                const link = document.createElement("a");
                link.href = image;
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                link.download = `tdsv-${type}-${format}-${timestamp}.png`;
                link.click();
            } catch (error) {
                console.error("Error generating image:", error);
                alert("Fehler beim Erstellen des Bildes. Bitte versuchen Sie es erneut.");
            } finally {
                setIsGenerating(false);
            }
        }
    };

    const getScoreTextStyle = (hasGlow: boolean) => {
        const strokeWidth = 2;
        const strokeColor = '#000000';
        
        const shadows = [
            `-${strokeWidth}px -${strokeWidth}px 0 ${strokeColor}`,
            `${strokeWidth}px -${strokeWidth}px 0 ${strokeColor}`,
            `-${strokeWidth}px ${strokeWidth}px 0 ${strokeColor}`,
            `${strokeWidth}px ${strokeWidth}px 0 ${strokeColor}`,
            `-${strokeWidth}px 0 0 ${strokeColor}`,
            `${strokeWidth}px 0 0 ${strokeColor}`,
            `0 -${strokeWidth}px 0 ${strokeColor}`,
            `0 ${strokeWidth}px 0 ${strokeColor}`
        ];

        if (hasGlow) {
            shadows.push(`0 0 25px rgba(220,38,38,0.5)`);
        }

        return {
            textShadow: shadows.join(', '),
            lineHeight: '1',
            display: 'block'
        };
    };

    const renderContent = () => {
        const commonContainerStyle = {
            width: `${FORMATS[format].width}px`, 
            height: `${FORMATS[format].height}px`,
            position: 'relative' as const,
            overflow: 'hidden',
        };

        if (type === 'match') {
            const { homeTeamName, awayTeamName, legs_home, legs_away, date } = data;
            const homeWon = legs_home > legs_away;
            const awayWon = legs_away > legs_home;
            const isLandscape = format === 'landscape';
            const isSquare = format === 'square';
            
            const containerFlexDir = isLandscape ? 'flex-row' : 'flex-col';
            const teamGap = isLandscape ? 'gap-[80px]' : isSquare ? 'gap-[40px]' : 'gap-[60px]';

            const bgStyle = {
                background: homeWon 
                    ? `linear-gradient(135deg, #450a0a 0%, #020617 60%)`
                    : awayWon 
                        ? `linear-gradient(135deg, #020617 40%, #450a0a 100%)`
                        : `linear-gradient(to bottom, #0f172a, #020617)`
            };

            return (
                <div className="flex flex-col font-sans bg-slate-950 text-white" style={{...commonContainerStyle, ...bgStyle}}>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none z-0">
                         <span className="text-[300px] font-black uppercase tracking-tighter leading-none text-white/5 select-none block" style={{ lineHeight: 1 }}>RESULT</span>
                    </div>

                    <div className="relative z-10 w-full h-full flex flex-col justify-between p-[60px]">
                        <div className="flex justify-center mb-[40px]">
                            <div className="bg-slate-900 border-[3px] border-slate-700 px-[60px] py-[20px] rounded-full shadow-2xl relative">
                                <span className="text-[36px] font-bold tracking-[0.3em] uppercase text-red-500 relative z-10 block" style={{ lineHeight: 1 }}>Full Time</span>
                            </div>
                        </div>

                        <div className={`flex ${containerFlexDir} ${teamGap} items-center justify-center flex-1`}>
                            <div className={`flex-1 w-full flex flex-col items-center justify-center relative ${homeWon ? 'scale-105' : 'opacity-80'}`}>
                                <div className="relative mb-[30px]">
                                    {homeWon && (
                                         <img src={getGlowSvgUrl('#dc2626')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-40 -z-10" alt="" />
                                    )}
                                    <div className={`relative p-[24px] rounded-[30px] border-[6px] z-10 ${homeWon ? 'bg-slate-900 border-red-600' : 'bg-slate-800 border-slate-600'}`}>
                                        <img src={getShieldSvgUrl(homeWon ? '#ef4444' : '#64748b')} alt="Home" style={{ width: '128px', height: '128px', display: 'block' }} />
                                    </div>
                                </div>
                                <h2 className={`text-[50px] leading-tight font-black uppercase tracking-tighter text-center drop-shadow-xl break-words w-full px-[10px] ${homeWon ? 'text-white' : 'text-slate-400'}`} style={{ lineHeight: 1.1 }}>{homeTeamName}</h2>
                                 {homeWon && <div className="mt-[30px] px-[40px] py-[10px] bg-red-600 text-white font-black tracking-[0.2em] uppercase text-[24px] rounded-full shadow-lg text-center" style={{ lineHeight: 1 }}>Winner</div>}
                            </div>

                            <div className="relative flex-shrink-0 flex items-center justify-center gap-[40px] z-20 mx-[20px]">
                                 <span 
                                    className={`text-[180px] font-black leading-none tracking-tighter block ${homeWon ? 'text-white' : 'text-slate-600'}`}
                                    style={getScoreTextStyle(homeWon)}
                                 >
                                     {legs_home}
                                 </span>
                                 <div className="flex flex-col justify-center h-[200px]">
                                     <span className="text-[100px] font-black text-slate-700 leading-none relative top-[-10px] block">:</span>
                                 </div>
                                 <span 
                                    className={`text-[180px] font-black leading-none tracking-tighter block ${awayWon ? 'text-white' : 'text-slate-600'}`}
                                    style={getScoreTextStyle(awayWon)}
                                 >
                                     {legs_away}
                                 </span>
                            </div>

                            <div className={`flex-1 w-full flex flex-col items-center justify-center relative ${awayWon ? 'scale-105' : 'opacity-80'}`}>
                                <div className="relative mb-[30px]">
                                    {awayWon && (
                                         <img src={getGlowSvgUrl('#dc2626')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-40 -z-10" alt="" />
                                    )}
                                    <div className={`relative p-[24px] rounded-[30px] border-[6px] z-10 ${awayWon ? 'bg-slate-900 border-red-600' : 'bg-slate-800 border-slate-600'}`}>
                                        <img src={getShieldSvgUrl(awayWon ? '#ef4444' : '#64748b')} alt="Away" style={{ width: '128px', height: '128px', display: 'block' }} />
                                    </div>
                                </div>
                                <h2 className={`text-[50px] leading-tight font-black uppercase tracking-tighter text-center drop-shadow-xl break-words w-full px-[10px] ${awayWon ? 'text-white' : 'text-slate-400'}`} style={{ lineHeight: 1.1 }}>{awayTeamName}</h2>
                                {awayWon && <div className="mt-[30px] px-[40px] py-[10px] bg-red-600 text-white font-black tracking-[0.2em] uppercase text-[24px] rounded-full shadow-lg text-center" style={{ lineHeight: 1 }}>Winner</div>}
                            </div>
                        </div>

                        {!isSquare && (
                            <div className="w-full bg-slate-900 rounded-[3rem] p-[30px] border border-slate-800 flex flex-col items-center justify-center mt-[40px]">
                                 <span className="text-red-500 font-bold uppercase tracking-widest text-[24px] mb-[10px] block" style={{ lineHeight: 1 }}>Match Date</span>
                                 <div className="flex items-center gap-[20px]">
                                     <img src={getCalendarIconUrl('#ffffff')} alt="Date" style={{ width: '48px', height: '48px', display: 'block' }} />
                                     <span className="text-[48px] font-black text-white uppercase tracking-tighter leading-none block" style={{ lineHeight: 1 }}>{date}</span>
                                 </div>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        if (type === 'fixture') {
            const { homeTeamName, awayTeamName, date } = data;
            const isLandscape = format === 'landscape';
            const containerFlexDir = isLandscape ? 'flex-row' : 'flex-col';
            const teamGap = isLandscape ? 'gap-[80px]' : 'gap-[40px]';

            return (
                 <div className="flex flex-col font-sans bg-slate-950 text-white" style={{...commonContainerStyle, background: 'linear-gradient(to bottom, #0f172a, #020617)' }}>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none z-0">
                         <span className="text-[250px] font-black uppercase tracking-tighter leading-none text-white/5 select-none block" style={{ lineHeight: 1 }}>MATCHDAY</span>
                    </div>
                    <div className="relative z-10 w-full h-full flex flex-col justify-between p-[60px]">
                        <div className="flex justify-center">
                            <div className="bg-slate-900 border-[3px] border-slate-700 px-[60px] py-[20px] rounded-full shadow-xl relative">
                                <span className="text-[36px] font-bold tracking-[0.3em] uppercase text-red-500 block" style={{ lineHeight: 1 }}>Upcoming</span>
                            </div>
                        </div>
                        <div className={`flex ${containerFlexDir} ${teamGap} items-center justify-center flex-1`}>
                            <div className="flex-1 w-full flex flex-col items-center justify-center relative">
                                <div className="relative mb-[30px]">
                                    <img src={getGlowSvgUrl('#ef4444')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-30 -z-10" alt="" />
                                    <div className="relative p-[24px] rounded-[30px] border-[6px] bg-slate-900 border-red-600">
                                        <img src={getShieldSvgUrl('#ef4444')} alt="Home Shield" style={{ width: '128px', height: '128px', display: 'block' }} />
                                    </div>
                                </div>
                                <h2 className="text-[50px] leading-tight font-black text-white uppercase tracking-tighter text-center drop-shadow-2xl break-words w-full px-[10px]" style={{ lineHeight: 1.1 }}>{homeTeamName}</h2>
                            </div>
                            <div className="relative flex-shrink-0 z-20 mx-[20px]">
                                <span className="text-[100px] font-black text-white/80 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] italic block" style={{ lineHeight: 1 }}>VS</span>
                            </div>
                            <div className="flex-1 w-full flex flex-col items-center justify-center relative">
                                 <div className="relative mb-[30px]">
                                    <img src={getGlowSvgUrl('#cbd5e1')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-10 -z-10" alt="" />
                                    <div className="relative p-[24px] rounded-[30px] border-[6px] bg-slate-900 border-slate-500">
                                        <img src={getShieldSvgUrl('#cbd5e1')} alt="Away Shield" style={{ width: '128px', height: '128px', display: 'block' }} />
                                    </div>
                                </div>
                                <h2 className="text-[50px] leading-tight font-black text-white uppercase tracking-tighter text-center drop-shadow-2xl break-words w-full px-[10px]" style={{ lineHeight: 1.1 }}>{awayTeamName}</h2>
                            </div>
                        </div>
                        <div className="w-full bg-slate-900 rounded-[3rem] p-[30px] border border-slate-800 flex flex-col items-center justify-center mt-[40px]">
                             <span className="text-red-500 font-bold uppercase tracking-widest text-[24px] mb-[10px] block" style={{ lineHeight: 1 }}>Match Date</span>
                             <div className="flex items-center gap-[20px]">
                                 <img src={getCalendarIconUrl('#ffffff')} alt="Date" style={{ width: '48px', height: '48px', display: 'block' }} />
                                 <span className="text-[48px] font-black text-white uppercase tracking-tighter leading-none block" style={{ lineHeight: 1 }}>{date}</span>
                             </div>
                        </div>
                    </div>
                </div>
            );
        }

        const { player, stats, teamName } = data;
        const name_initials = player.name.split(' ').map((n: string) => n[0]).join('').substring(0,2).toUpperCase();
        const safeStats = {
            winRate: stats?.winRate || '0',
            wins: stats?.wins || 0,
            played: stats?.played || 0,
            elo: player?.elo || 1500
        };

        return (
            <div className="flex flex-col font-sans bg-slate-950 text-white" style={commonContainerStyle}>
                <div className="absolute inset-0 bg-[#020617]"></div>
                <div className="absolute top-[10%] right-[10%] w-0 h-0 shadow-[0_0_600px_350px_rgba(239,68,68,0.4)] pointer-events-none"></div>
                <div className="absolute bottom-[10%] left-[10%] w-0 h-0 shadow-[0_0_600px_350px_rgba(30,41,59,0.5)] pointer-events-none"></div>
                
                <div className="relative z-20 px-[60px] pt-[60px] flex justify-between items-start">
                    <div className="flex flex-col max-w-[700px]">
                        <div className="flex items-center gap-[20px] mb-[10px]">
                             <div className="bg-red-600 h-[6px] w-[50px] rounded-full"></div>
                             <span className="text-red-500 font-bold uppercase tracking-[0.4em] text-[24px] block" style={{ lineHeight: 1 }}>Team</span>
                        </div>
                        <h2 className="text-[60px] font-black text-white uppercase tracking-tighter leading-[0.9] drop-shadow-2xl break-words">
                            {teamName}
                        </h2>
                    </div>

                    <div className="relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80px] h-[80px] shadow-[0_0_60px_30px_rgba(220,38,38,0.3)] rounded-full pointer-events-none"></div>
                        <img src={getShieldSvgUrl('#ef4444')} alt="Team Shield" style={{ width: '140px', height: '140px', display: 'block', position: 'relative', zIndex: 10 }} />
                    </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center w-full relative z-10 mt-[-60px]">
                    
                    <div className="relative mb-[50px]">
                        <div className="w-[580px] h-[580px] rounded-full p-[8px] bg-gradient-to-b from-slate-700 to-slate-900 shadow-[0_0_80px_rgba(0,0,0,0.8)] relative z-10">
                             <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 border-[6px] border-slate-800 flex items-center justify-center relative">
                                {player.avatar ? (
                                    <img src={`data:image/png;base64,${player.avatar}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar" />
                                ) : (
                                    <span className="text-[200px] font-black text-slate-800 block" style={{ lineHeight: 1 }}>{name_initials}</span>
                                )}
                                <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.6)] rounded-full pointer-events-none"></div>
                            </div>
                        </div>

                        <div className="absolute bottom-[20px] right-0 bg-red-600 text-white pl-[30px] pr-[40px] py-[10px] rounded-l-full font-black text-[48px] shadow-[0_10px_30px_rgba(220,38,38,0.4)] border-[6px] border-slate-950 rotate-[-6deg] z-20 translate-x-[20px] flex items-center">
                            <span style={{ lineHeight: 1 }}>{safeStats.elo}</span>
                            <span className="text-[20px] font-bold ml-[10px] opacity-80 uppercase tracking-wider block" style={{ lineHeight: 1 }}>ELO</span>
                        </div>
                    </div>

                    <h1 className="text-[90px] font-black text-white uppercase tracking-tighter leading-none text-center drop-shadow-2xl italic relative z-20 px-[20px]" style={{ lineHeight: 0.9 }}>
                        {player.name}
                    </h1>
                </div>

                <div className="relative z-20 px-[60px] pb-[60px]">
                    <div className="bg-slate-900/90 border border-slate-700 rounded-[40px] p-[30px] shadow-2xl flex justify-between items-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>

                        <div className="flex items-center gap-[20px] px-[20px] border-r border-slate-700 w-1/3 justify-center">
                            <div className="p-[16px] bg-emerald-500/10 rounded-[16px]">
                                <img src={getTrophyIconUrl('#10b981')} alt="Win Rate" style={{ width: '48px', height: '48px', display: 'block' }} />
                            </div>
                            <div>
                                <span className="block text-[24px] font-bold text-slate-400 uppercase tracking-widest mb-[5px]" style={{ lineHeight: 1 }}>Win Rate</span>
                                <span className="block text-[50px] font-black text-white leading-none" style={{ lineHeight: 1 }}>{safeStats.winRate}<span className="text-[24px] text-emerald-500">%</span></span>
                            </div>
                        </div>

                        <div className="flex items-center gap-[20px] px-[20px] border-r border-slate-700 w-1/3 justify-center">
                             <div className="p-[16px] bg-blue-500/10 rounded-[16px]">
                                <img src={getBarChartIconUrl('#3b82f6')} alt="Matches" style={{ width: '48px', height: '48px', display: 'block' }} />
                            </div>
                            <div>
                                <span className="block text-[24px] font-bold text-slate-400 uppercase tracking-widest mb-[5px]" style={{ lineHeight: 1 }}>Matches</span>
                                <span className="block text-[50px] font-black text-white leading-none" style={{ lineHeight: 1 }}>{safeStats.played}</span>
                            </div>
                        </div>

                         <div className="flex items-center gap-[20px] px-[20px] w-1/3 justify-center">
                             <div className="p-[16px] bg-amber-500/10 rounded-[16px]">
                                <img src={getZapIconUrl('#f59e0b')} alt="Wins" style={{ width: '48px', height: '48px', display: 'block' }} />
                            </div>
                            <div>
                                <span className="block text-[24px] font-bold text-slate-400 uppercase tracking-widest mb-[5px]" style={{ lineHeight: 1 }}>Victories</span>
                                <span className="block text-[50px] font-black text-white leading-none" style={{ lineHeight: 1 }}>{safeStats.wins}</span>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-xl p-0 sm:p-4 animate-fade-in" onClick={onClose}>
            
            {/* CAPTURE AREA (OFF-SCREEN) */}
            <div 
                data-html2canvas-capture
                style={{ 
                    position: 'fixed', 
                    top: '-9999px', 
                    left: '-9999px',
                    width: `${FORMATS[format].width}px`, 
                    height: `${FORMATS[format].height}px`,
                    zIndex: '-1000',
                }}
            >
                <div ref={captureRef}>
                     {data && renderContent()}
                </div>
            </div>

            {/* PREVIEW CONTAINER */}
            <div 
                className="relative bg-slate-900/50 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl flex flex-col max-h-full overflow-hidden" 
                onClick={e => e.stopPropagation()}
                style={{ width: 'auto', maxWidth: '100%' }}
            >
                <div className="p-4 border-b border-slate-700/80 flex justify-between items-center bg-slate-900">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <InstagramIcon className="w-5 h-5 text-red-500" />
                        Share {type === 'match' ? 'Result' : type === 'player' ? 'Profile' : 'Fixture'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="flex-1 overflow-hidden relative bg-[#020617] flex items-center justify-center p-8" ref={containerRef}>
                     <div 
                        style={{
                            width: `${FORMATS[format].width}px`, 
                            height: `${FORMATS[format].height}px`,
                            transform: `scale(${scale})`,
                            transformOrigin: 'center center',
                            boxShadow: '0 0 40px rgba(0,0,0,0.5)',
                            pointerEvents: 'none' // Prevent interaction with preview
                        }}
                     >
                        {data && renderContent()}
                     </div>
                </div>

                <div className="p-4 border-t border-slate-700/80 bg-slate-900 space-y-4">
                     <div className="flex justify-center gap-2 overflow-x-auto pb-2 sm:pb-0">
                        {(Object.keys(FORMATS) as AspectRatio[]).map((fmt) => (
                            <button
                                key={fmt}
                                onClick={() => setFormat(fmt)}
                                className={`flex flex-col items-center p-2 rounded-lg border transition-all min-w-[80px] ${
                                    format === fmt 
                                    ? 'bg-slate-800 border-red-500 text-white' 
                                    : 'border-transparent text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                                }`}
                            >
                                {FORMATS[fmt].icon}
                                <span className="text-[10px] mt-1 font-medium whitespace-nowrap">{FORMATS[fmt].label}</span>
                            </button>
                        ))}
                     </div>

                    <div className="flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                            Cancel
                        </button>
                        <button 
                            onClick={handleDownload}
                            disabled={isGenerating}
                            className="inline-flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-lg shadow-red-900/20 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? (
                                <>
                                    <svg className="animate-spin -ml-1 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <DownloadIcon className="w-4 h-4" />
                                    Download Image
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};