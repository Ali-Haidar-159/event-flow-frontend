import React, { useMemo } from 'react';
import { createQRCodeMatrix } from '../../utils/qrCode';

interface QRCodeViewProps {
  value: string;
  size?: number;
  className?: string;
  darkColor?: string;
  lightColor?: string;
}

export const QRCodeView: React.FC<QRCodeViewProps> = ({
  value,
  size = 180,
  className = '',
  darkColor = '#0f172a',
  lightColor = '#ffffff'
}) => {
  const matrix = useMemo(() => {
    try {
      return createQRCodeMatrix(value || 'EVENTFLOW');
    } catch {
      return null;
    }
  }, [value]);

  if (!matrix) {
    return (
      <div
        style={{ width: size, height: size }}
        className="flex items-center justify-center bg-slate-100 dark:bg-zinc-800 text-xs text-slate-400 rounded-xl"
      >
        QR unavailable
      </div>
    );
  }

  const moduleCount = matrix.length;
  const margin = 2;
  const total = moduleCount + margin * 2;

  // Build SVG path for all dark modules for optimal rendering performance
  const pathParts: string[] = [];
  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (matrix[r][c]) {
        pathParts.push(`M${c + margin},${r + margin}h1v1h-1z`);
      }
    }
  }
  const pathData = pathParts.join('');

  return (
    <div
      className={`inline-block p-2 rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80 dark:ring-zinc-800 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${total} ${total}`}
        width="100%"
        height="100%"
        shapeRendering="crispEdges"
      >
        <rect width={total} height={total} fill={lightColor} rx="1" />
        <path d={pathData} fill={darkColor} />
      </svg>
    </div>
  );
};
