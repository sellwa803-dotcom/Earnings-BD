const STEPS = [
  {
    number: '০১',
    title: 'তালিকা থেকে সাইট দেখুন',
    description:
      'পেমেন্ট মাধ্যম, সর্বনিম্ন উইথড্র এবং যাচাইয়ের অবস্থা দেখে আপনার উপযোগী সাইটটি সহজেই খুঁজে নিন।',
  },
  {
    number: '০২',
    title: 'ছবিসহ কাজের নিয়ম বুঝুন',
    description:
      'যেকোনো সাইটের বিস্তারিত খুলে প্রতিটি কাজের স্ক্রিনশট ও বাংলা নির্দেশনা বড় করে দেখে কাজ শুরু করুন।',
  },
  {
    number: '০৩',
    title: 'সংরক্ষণ ও শেয়ার করুন',
    description:
      'দরকারি সাইটগুলো বুকমার্ক করে রাখুন এবং এক ক্লিকেই লিংক বা গোছানো বাংলা পোস্ট কপি করে অন্যদের পাঠান।',
  },
];

export function HowItWorks() {
  return (
    <section className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {STEPS.map((step) => (
            <div key={step.number} className="flex flex-col">
              <span className="font-mono text-xs font-medium text-[#047857] tabular-nums">
                {step.number}
              </span>
              <h2 className="mt-2 font-display text-lg font-semibold text-[#0F172A]">
                {step.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
