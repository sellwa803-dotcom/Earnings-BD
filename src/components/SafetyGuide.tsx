const GUIDE_ITEMS = [
  {
    number: '০১',
    title: 'আগে টাকা চাইলে সতর্ক হোন',
    body: 'বিশ্বস্ত কোনো ইনকাম সাইট অ্যাকাউন্ট খোলার জন্য কখনো জামানত বা নিবন্ধন ফি দাবি করে না।',
  },
  {
    number: '০২',
    title: 'পেমেন্ট মাধ্যম ও সময়সীমা যাচাই করুন',
    body: 'কাজ শুরু করার আগে দেখে নিন সাইটটি বাংলাদেশ থেকে Payoneer, ব্যাংক ট্রান্সফার বা অন্য কোন মাধ্যমে পেমেন্ট দেয়।',
  },
  {
    number: '০৩',
    title: 'পাসওয়ার্ড ও ব্যক্তিগত তথ্য সুরক্ষিত রাখুন',
    body: 'প্রতিটি প্ল্যাটফর্মে আলাদা পাসওয়ার্ড ব্যবহার করুন এবং কখনোই কোনো অচেনা ওয়েবসাইটে ওটিপি বা ব্যাংক পিন শেয়ার করবেন না।',
  },
  {
    number: '০৪',
    title: 'বাস্তবসম্মত আয়ের লক্ষ্য রাখুন',
    body: 'রাতে রাতে বড়লোক হওয়ার প্রতিশ্রুতি দেওয়া সাইটগুলো এড়িয়ে চলুন। নিয়মিত দক্ষতা বাড়িয়ে কাজ করলে দীর্ঘমেয়াদে ভালো আয় সম্ভব।',
  },
];

export function SafetyGuide() {
  return (
    <section id="guide" className="border-t border-[#E2E8F0] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#047857]">নিরাপত্তা নির্দেশিকা</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
            কোনো সাইটে কাজ শুরু করার আগে চারটি জরুরি বিষয়
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
            অনলাইনে নিরাপদে কাজ করার এবং ভুয়া প্ল্যাটফর্ম এড়িয়ে চলার জন্য এই সাধারণ নিয়মগুলো মেনে চলুন।
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDE_ITEMS.map((item) => (
            <div
              key={item.number}
              className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-6"
            >
              <span className="font-mono text-xs font-medium text-[#047857] tabular-nums">
                {item.number}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
