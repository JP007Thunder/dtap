/** Lightweight placeholder while the 3D scene chunk loads (also shown before capability detection). */
export function SceneSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="relative aspect-[3.4/2.145] w-[78%] max-w-[470px] overflow-hidden rounded-[24px] border border-[#DADADA] bg-gradient-to-br from-white via-[#F6F6F6] to-[#EAF4FE] shadow-card">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2.2s_infinite] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
        <div className="absolute left-[8%] top-[27%] h-[17%] w-[14%] rounded-md border border-[#2A9DF4]/25 bg-[#2A9DF4]/10" />
        <div className="absolute bottom-[16%] left-[8%] h-[8%] w-[42%] rounded-md bg-[#111111]/[0.08]" />
        <div className="absolute bottom-[8%] left-[8%] h-[4%] w-[28%] rounded-md bg-[#111111]/[0.05]" />
      </div>
    </div>
  );
}
