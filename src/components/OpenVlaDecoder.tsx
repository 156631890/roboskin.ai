'use client';

import { useState } from 'react';
import trace from '../../public/tutorials/openvla/trace.json';

// Movement tokens stay fixed. Only the seventh dimension bypasses quantile scaling.
export function decodeSpatialGripper(token: number) {
  const intervals = trace.bin_edges - 1;
  const index = Math.max(0, Math.min(intervals - 1, trace.vocabulary - token - 1));
  const decoded = (2 * index + 1) / intervals - 1;
  return { decoded, command: -Math.sign(2 * decoded - 1) };
}

export default function OpenVlaDecoder() {
  const [token, setToken] = useState(trace.examples[0].tokens[6]);
  const { decoded, command } = decodeSpatialGripper(token);
  return (
    <div className="my-5 max-w-4xl rounded-lg border border-white/15 bg-black/30 p-5">
      <label htmlFor="gripper-token" className="text-sm font-semibold text-white">Gripper action from the seventh token</label>
      <output htmlFor="gripper-token" className="mt-4 grid grid-cols-3 gap-2 font-mono text-lg text-white sm:text-2xl">
        <span><span className="block font-sans text-xs text-soft">Token ID</span>{token}</span>
        <span><span className="block font-sans text-xs text-soft">Decoded</span>{decoded.toFixed(4)}</span>
        <span className="text-[#ffd5c5]"><span className="block font-sans text-xs text-soft">LIBERO input</span>{command > 0 ? '+1' : command}</span>
      </output>
      <input id="gripper-token" type="range" min={trace.vocabulary - trace.bin_edges + 1} max={trace.vocabulary - trace.bin_edges / 2}
        value={token} onChange={event => setToken(event.currentTarget.valueAsNumber)}
        className="my-3 block h-10 w-full cursor-pointer accent-[#ff7744] [@media(scripting:none)]:hidden" />
      <div className="flex flex-wrap gap-3 [@media(scripting:none)]:hidden">
        {trace.examples.map(({ tokens }) => (
          <button type="button" key={tokens[6]} aria-pressed={tokens[6] === token}
            className="rounded border border-white/25 px-3 py-2.5 text-sm text-white hover:border-white aria-pressed:border-[#ff7744] aria-pressed:bg-[#ff7744]/15"
            onClick={() => setToken(tokens[6])}>Try {tokens[6]}{' '}</button>
        ))}
      </div>
    </div>
  );
}
