import { BrandMark } from "@/components/ui/brand-mark";

// The blue panel beside the sign-in form: the StaffHub name and one line
// about what the system is for.
export function BrandPanel() {
  return (
    <div className="flex h-full min-h-80 flex-col justify-end gap-3.5 bg-linear-to-b from-primary to-primary-hover px-7 pt-7 pb-8 text-white lg:min-h-[34rem] lg:px-9 lg:pb-10">
      <div className="flex items-center gap-2.5 font-semibold tracking-[-0.01em]">
        <BrandMark className="size-7 rounded-md bg-white text-sm text-primary" />
        Primeway StaffHub
      </div>

      <p className="text-[2rem] leading-[1.15] font-medium tracking-[-0.02em]">
        Every carer, <span className="block text-sky">ready to work.</span>
      </p>

      <p className="max-w-[22rem] text-base leading-normal text-white/75">
        Recruitment, checks, training and documents for each member of staff,
        kept together.
      </p>
    </div>
  );
}
