'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export default function YearSelector({ 
  selectedYear, 
  availableYears 
}: { 
  selectedYear: number;
  availableYears: number[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleYearChange = (year: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('year', year);
    router.push(`/accountant/financial?${params.toString()}`);
  };

  return (
    <select
      className="rounded-md border border-gray-300 px-3 py-2 pr-8 appearance-none bg-white bg-[url('/expand_more.svg')] bg-[length:20px_20px] bg-no-repeat bg-[center_right_8px]"
      value={selectedYear}
      onChange={(e) => handleYearChange(e.target.value)}
    >
      {availableYears.map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
    </select>
  );
}