'use client';

import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, BarChart, Bar, ResponsiveContainer
} from 'recharts';
import { Card } from "@/components/ui/card";

interface MonthlyData {
  month: string;
  income: number;
}

interface CategoryData {
  name: string;
  amount: number;
  pending: number;
}

interface SummaryData {
  totalIncome: number;
  totalPending: number;
  delinquencyRate: number;
}

interface FinancialDashboardProps {
  summaryData: SummaryData;
  monthlyData: MonthlyData[];
  categoryData: CategoryData[];
}

const FinancialDashboard = ({ 
  summaryData, 
  monthlyData, 
  categoryData 
}: FinancialDashboardProps) => {
  return (
    
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Ingresos Totales</p>
            <p className="text-2xl font-bold">
              {new Intl.NumberFormat('es-PY', {
                style: 'currency',
                currency: 'PYG',
                maximumFractionDigits: 0
              }).format(summaryData.totalIncome)}
            </p>
            <p className="text-xs text-muted-foreground">
              Incluye todos los pagos recibidos
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Facturas Pendientes</p>
            <p className="text-2xl font-bold">
              {new Intl.NumberFormat('es-PY', {
                style: 'currency',
                currency: 'PYG',
                maximumFractionDigits: 0
              }).format(summaryData.totalPending)}
            </p>
            <p className="text-xs text-muted-foreground">
              Total de facturas sin pagar
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Tasa de Morosidad</p>
            <p className="text-2xl font-bold">
              {summaryData.delinquencyRate.toFixed(1)}%
            </p>
            <p className="text-xs text-muted-foreground">
              Porcentaje de facturas vencidas
            </p>
          </div>
        </Card>
      </div>
              
      {/* Revenue Chart */}
      <Card className="p-6">
        <div className="flex flex-col space-y-4">
          <h3 className="text-lg font-medium">Ingresos Mensuales</h3>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
              
                data={monthlyData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number) => 
                    new Intl.NumberFormat('es-PY', {
                      style: 'currency',
                      currency: 'PYG',
                      maximumFractionDigits: 0
                    }).format(value)
                  }
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="income"
                  name="Ingresos"
                  stroke="#8884d8"
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      {/* Category Distribution */}
      <Card className="p-6">
        <div className="flex flex-col space-y-4">
          <h3 className="text-lg font-medium">Distribución por Categoría</h3>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number) => 
                    new Intl.NumberFormat('es-PY', {
                      style: 'currency',
                      currency: 'PYG',
                      maximumFractionDigits: 0
                    }).format(value)
                  }
                />
                <Legend />
                <Bar dataKey="amount" name="Monto" fill="#82ca9d" />
                <Bar dataKey="pending" name="Pendiente" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default FinancialDashboard;