'use client'
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Reading {
  date: Date;
  consumption: number;
}

const monthNames = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

const MonthlyConsumptionChart = ({ data }: { data: Reading[] }) => {
    // Extraer años únicos de los datos
    const years = Array.from(new Set(data.map(reading => 
      new Date(reading.date).getFullYear()
    ))).sort();
  
    // Estado para el año seleccionado
    const [selectedYear, setSelectedYear] = useState(years[years.length - 1]);
  
    // Filtrar y procesar datos
    const processData = () => {
      const monthlyAverages: {
        [key: number]: {
          month: number;
          monthName: string;
          totalConsumption: number;
          count: number;
        }
      } = {};
  
      // Inicializar promedios mensuales
      monthNames.forEach((_, index) => {
        monthlyAverages[index + 1] = {
          month: index + 1,
          monthName: monthNames[index],
          totalConsumption: 0,
          count: 0
        };
      });
  
      // Filtrar por año seleccionado y calcular totales
      data.filter(reading => {
        const readingDate = new Date(reading.date);
        return readingDate.getFullYear() === selectedYear;
      }).forEach(reading => {
        const date = new Date(reading.date);
        const month = date.getMonth() + 1;
        monthlyAverages[month].totalConsumption += reading.consumption || 0;
        monthlyAverages[month].count += 1;
      });
  
      // Calcular promedios
      return Object.values(monthlyAverages).map(monthly => ({
        month: monthly.monthName,
        averageConsumption: monthly.count > 0 
          ? monthly.totalConsumption / monthly.count 
          : 0
      }));
    };
  
    const chartData = processData();
  
    return (
      <div className="w-full h-full">
        <div className="mb-4 flex justify-end">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="rounded-md border border-gray-300 px-3 py-2 pr-8 appearance-none bg-white bg-[url('/expand_more.svg')] bg-[length:20px_20px] bg-no-repeat bg-[center_right_8px]"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => `${Number(value).toFixed(2)} m³`} />
            <Legend />
            <Line
              type="monotone"
              dataKey="averageConsumption"
              name="Consumo Promedio"
              stroke="#82ca9d"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };

export default MonthlyConsumptionChart;