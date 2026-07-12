import React from 'react';
import { TelemetryState } from '../types';

interface MissionMapProps {
  scenarioId: string;
  telemetry: TelemetryState;
  virtualTime: number;
}

export const MissionMap: React.FC<MissionMapProps> = ({ scenarioId, telemetry, virtualTime }) => {
  const isColdAisle = scenarioId === 'COLD_AISLE';

  // Telemetry extracts
  const tempA = telemetry['server.tempHallA']?.value ?? 21.4;
  const tempB = telemetry['server.tempHallB']?.value ?? 22.1;
  const floodLevel = telemetry['facility.floodWaterLevel']?.value ?? 0;
  const pump2 = telemetry['facility.pump2Status']?.value ?? 'NOMINAL';
  const waterFlow = telemetry['facility.waterFlow']?.value ?? 180;

  const samActive = telemetry['threat.samActive']?.value ?? false;
  const windSpeed = telemetry['environment.windSpeed']?.value ?? 12;

  return (
    <div className="w-full bg-[#0F1626] border border-[#24354F] rounded-lg p-4 flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs uppercase tracking-widest text-[#8E9AAB] font-mono">Telemetry Map</span>
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse"></span>
          <span className="text-[10px] text-[#00E676] font-mono">LIVE FEED (4Hz)</span>
        </div>
      </div>

      <div className="flex-1 relative flex items-center justify-center min-h-[220px]">
        {isColdAisle ? (
          /* SVG Render of Data Center Vitals */
          <svg className="w-full h-full min-h-[200px]" viewBox="0 0 400 200" fill="none">
            {/* Grid background */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#172237" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" rx="4" />

            {/* Cooling Infrastructure Loop */}
            <path
              d="M 50 140 L 50 160 L 350 160 L 350 140"
              stroke={pump2 === 'FAILED' ? '#FF1744' : '#00E676'}
              strokeWidth="4"
              strokeDasharray="5,5"
              className="animate-[dash_2s_linear_infinite]"
            />
            <path
              d="M 50 60 L 50 40 L 350 40 L 350 60"
              stroke="#00E676"
              strokeWidth="4"
              strokeDasharray="5,5"
              className="animate-[dash_2s_linear_infinite]"
            />

            {/* Server Hall A */}
            <rect x="30" y="60" width="120" height="80" rx="4" fill="#172237" stroke={tempA > 35 ? '#FF1744' : '#24354F'} strokeWidth="1.5" />
            <text x="90" y="80" fill="#F0F4F8" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">HALL A (PRIMARY)</text>
            <text x="90" y="105" fill={tempA > 35 ? '#FF1744' : '#00E676'} fontSize="16" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{tempA.toFixed(1)}°C</text>
            <text x="90" y="125" fill="#8E9AAB" fontSize="8" textAnchor="middle">Load: Active Evac Target</text>

            {/* Server Hall B */}
            <rect x="250" y="60" width="120" height="80" rx="4" fill="#172237" stroke={tempB > 30 ? '#FFB300' : '#24354F'} strokeWidth="1.5" />
            <text x="310" y="80" fill="#F0F4F8" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">HALL B (FAILOVER)</text>
            <text x="310" y="105" fill="#8E9AAB" fontSize="16" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{tempB.toFixed(1)}°C</text>
            <text x="310" y="125" fill="#8E9AAB" fontSize="8" textAnchor="middle">Flow: {waterFlow} GPM</text>

            {/* Cooling Pump 1 (Nominal) */}
            <circle cx="70" y="160" r="10" fill="#172237" stroke="#00E676" strokeWidth="2" />
            <text x="70" y="163" fill="#00E676" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">P1</text>

            {/* Cooling Pump 2 (Failed status) */}
            <circle cx="130" y="160" r="10" fill="#172237" stroke={pump2 === 'FAILED' ? '#FF1744' : '#00E676'} strokeWidth="2" />
            <text x="130" y="163" fill={pump2 === 'FAILED' ? '#FF1744' : '#00E676'} fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">P2</text>

            {/* Basement water flood indicator */}
            {floodLevel > 0 && (
              <g>
                <rect x="0" y={200 - floodLevel * 30} width="400" height={floodLevel * 30} fill="#FF1744" fillOpacity="0.25" />
                <line x1="0" y1={200 - floodLevel * 30} x2="400" y2={200 - floodLevel * 30} stroke="#FF1744" strokeWidth="1.5" strokeDasharray="3,3" />
                <text x="200" y={190 - floodLevel * 10} fill="#FF1744" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  BASEMENT WATER DEPTH: {floodLevel.toFixed(2)}m
                </text>
              </g>
            )}
          </svg>
        ) : (
          /* SVG Render of SOCOM Tactical Airspace Map */
          <svg className="w-full h-full min-h-[200px]" viewBox="0 0 400 200" fill="none">
            <rect width="100%" height="100%" fill="#080C14" rx="4" />
            {/* Tactical Grid */}
            <defs>
              <pattern id="tacGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#172237" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#tacGrid)" />

            {/* Air corridor flight path Alpha */}
            <path
              d="M 50 150 L 200 40 L 350 150"
              fill="none"
              stroke={samActive ? '#FF1744' : '#00E676'}
              strokeWidth="2.5"
              strokeDasharray="6,4"
              className={!samActive ? 'animate-[dash_1.5s_linear_infinite]' : ''}
            />
            <text x="200" y="30" fill={samActive ? '#FF1744' : '#00E676'} fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              {samActive ? 'AIR CORRIDOR FORBIDDEN' : 'AIR CORRIDOR OPEN'}
            </text>

            {/* Ground Ridge Path Beta */}
            <path
              d="M 50 150 C 120 180, 280 180, 350 150"
              fill="none"
              stroke={floodLevel > 1.2 ? '#FF1744' : '#8E9AAB'}
              strokeWidth="2"
              strokeDasharray="4,4"
            />
            <text x="200" y="190" fill={floodLevel > 1.2 ? '#FF1744' : '#8E9AAB'} fontSize="8" textAnchor="middle" fontFamily="monospace">
              {floodLevel > 1.2 ? 'RIDGE ROUTE BLOCKED (FLOODED)' : 'RIDGE PATH BETA'}
            </text>

            {/* Ground Ravine Path Gamma */}
            <path
              d="M 50 150 Q 200 110 350 150"
              fill="none"
              stroke="#FFD600"
              strokeWidth="2"
            />
            <text x="200" y="125" fill="#FFD600" fontSize="8" textAnchor="middle" fontFamily="monospace">
              RAVINE PATH GAMMA (COVERED)
            </text>

            {/* Base Camp / Host Start */}
            <circle cx="50" y="150" r="6" fill="#172237" stroke="#F0F4F8" strokeWidth="1.5" />
            <text x="50" y="138" fill="#F0F4F8" fontSize="8" textAnchor="middle" fontFamily="monospace">BASE</text>

            {/* Recon Team Rescue Point Target */}
            <polygon points="350,140 355,152 345,152" fill="#FFD600" stroke="#FFD600" strokeWidth="1" />
            <text x="350" y="165" fill="#FFD600" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">TEAM VANGUARD</text>

            {/* SAM Emitter Bubble */}
            {samActive && (
              <g>
                <circle cx="200" cy="80" r="60" fill="#FF1744" fillOpacity="0.12" stroke="#FF1744" strokeWidth="1" strokeDasharray="3,3" />
                <circle cx="200" cy="80" r="4" fill="#FF1744" />
                <text x="200" y="70" fill="#FF1744" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  SA-15 SAM EMITTER
                </text>
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Sensor Telemetry Badges */}
      <div className="grid grid-cols-3 gap-2 mt-3 border-t border-[#24354F] pt-3">
        {isColdAisle ? (
          <>
            <div className="flex flex-col">
              <span className="text-[9px] text-[#8E9AAB] uppercase font-mono">Loop Flow</span>
              <span className="text-xs font-mono font-bold text-[#F0F4F8]">{waterFlow} GPM</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-[#8E9AAB] uppercase font-mono">Pump 2 status</span>
              <span className={`text-xs font-mono font-bold ${pump2 === 'FAILED' ? 'text-[#FF1744]' : 'text-[#00E676]'}`}>{pump2}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-[#8E9AAB] uppercase font-mono">Water Level</span>
              <span className="text-xs font-mono font-bold text-[#F0F4F8]">{floodLevel.toFixed(2)}m</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col">
              <span className="text-[9px] text-[#8E9AAB] uppercase font-mono">SAM RADAR</span>
              <span className={`text-xs font-mono font-bold ${samActive ? 'text-[#FF1744]' : 'text-[#00E676]'}`}>
                {samActive ? 'ACTIVE DETECT' : 'CLEAR'}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-[#8E9AAB] uppercase font-mono">Wind Speed</span>
              <span className="text-xs font-mono font-bold text-[#F0F4F8]">{windSpeed} KTS</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-[#8E9AAB] uppercase font-mono">Comms Signal</span>
              <span className="text-xs font-mono font-bold text-[#F0F4F8]">{telemetry['comms.signalStrength']?.value ?? 92}%</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
