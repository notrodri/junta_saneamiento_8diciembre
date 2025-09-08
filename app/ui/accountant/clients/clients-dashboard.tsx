'use client';  

import React from 'react';
import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import MonthlyConsumptionChart from '@/app/ui/accountant/clients/monthlyConsumptionChart'

interface YearlyConsumptionData {
  year: number;
  totalConsumption: number;
  averageConsumption: number;
}

interface ClientsData {
  totalClients: number;
  activeMeters: number;
  inactiveMeters: number;
  yearlyConsumption: YearlyConsumptionData[];
  monthlyConsumption: {
    month: number;
    averageConsumption: number;
  }[];
}

interface ClientsDashboardProps {
  data: ClientsData;
}

const ClientsDashboard: React.FC<ClientsDashboardProps> = ({ data }) => {
  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Total Clientes</p>
            <p className="text-2xl font-bold">
              {data.totalClients}
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Medidores Activos</p>
            <p className="text-2xl font-bold">
              {data.activeMeters}
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Medidores Inactivos</p>
            <p className="text-2xl font-bold">
              {data.inactiveMeters}
            </p>
          </div>
        </Card>
      </div>

      {/* Consumption Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <div className="flex flex-col space-y-4">
            <h3 className="text-lg font-medium">Consumo Total por Año</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.yearlyConsumption}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => `${value} m³`} />
                  <Legend />
                  <Bar 
                    dataKey="totalConsumption" 
                    name="Consumo Total" 
                    fill="#8884d8" 
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col space-y-4">
            <h3 className="text-lg font-medium">Consumo Promedio Mensual</h3>
            <div className="h-80 w-full">
              <MonthlyConsumptionChart data={data.monthlyConsumption.map(item => ({
                date: new Date(2025, item.month - 1, 1),
                consumption: item.averageConsumption
              }))} />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ClientsDashboard;