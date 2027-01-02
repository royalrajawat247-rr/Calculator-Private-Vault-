import React from 'react';
import type { TranslationDict } from '../i18n/translations';

interface AdsterraBannerSlotProps {
  t?: TranslationDict;
}

export const AdsterraBannerSlot: React.FC<AdsterraBannerSlotProps> = () => {
  return (
    <div className="flex flex-col items-center justify-center my-3 w-full">
      <div className="w-[300px] h-[250px] rounded-xl overflow-hidden border border-white/10 bg-[#000000] shadow-lg flex items-center justify-center">
        <iframe
          srcDoc={`<!DOCTYPE html><html><head><style>html,body{margin:0;padding:0;width:100%;height:100%;background:#000000;overflow:hidden;display:flex;align-items:center;justify-content:center;}</style></head><body><script>  atOptions = {    'key' : '14ab84bb631fc528da7f4068bbf16386',    'format' : 'iframe',    'height' : 250,    'width' : 300,    'params' : {}  };</script><script data-cfasync="false" src="https://bicea.org/22/14ab84bb631fc528da7f4068bbf16386"></script></body></html>`}
          sandbox="allow-scripts allow-same-origin"
          className="w-[300px] h-[250px] border-0 bg-[#000000]"
          title="Sponsored Slot"
        />
      </div>
      <p className="mt-1.5 text-[10px] font-medium text-slate-400 tracking-wide text-center">
        Sponsored • RR Tech Labs
      </p>
    </div>
  );
};
