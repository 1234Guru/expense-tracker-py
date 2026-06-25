import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Grid2 as Grid,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { budgetsApi, reportsApi, transactionsApi } from '../services/api';
import type { Budget, ReportSummary, Transaction } from '../types';
import { format } from 'date-fns';

const COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6'];

export default function DashboardPage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);

  useEffect(() => {
    const load = async () => {
      const [summaryRes, txRes, budgetRes] = await Promise.all([
        reportsApi.summary(),
        transactionsApi.list(),
        budgetsApi.list(),
      ]);
      setSummary(summaryRes.data);
      setTransactions(txRes.data.slice(0, 5));
      setBudgets(budgetRes.data);
    };
    void load();
  }, []);

  const chartData = Object.entries(summary?.by_category || {}).map(([name, value]) => ({ name, value }));

  return (
    <Stack spacing={3}>
      <Typography variant="h4" fontWeight={700}>
        Dashboard
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Total Income</Typography>
              <Typography variant="h4" color="success.main">
                ${summary?.total_income.toFixed(2) ?? '0.00'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Total Expenses</Typography>
              <Typography variant="h4" color="error.main">
                ${summary?.total_expense.toFixed(2) ?? '0.00'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Net Balance</Typography>
              <Typography variant="h4">${summary?.net.toFixed(2) ?? '0.00'}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: 360 }}>
            <CardContent sx={{ height: '100%' }}>
              <Typography variant="h6" gutterBottom>
                Spending by Category
              </Typography>
              <ResponsiveContainer width="100%" height="85%">
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {chartData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Budget Progress
              </Typography>
              <Stack spacing={2}>
                {budgets.length === 0 && (
                  <Typography color="text.secondary">No budgets set yet.</Typography>
                )}
                {budgets.map((budget) => {
                  const spent = budget.spent ?? 0;
                  const progress = Math.min((spent / budget.amount) * 100, 100);
                  return (
                    <BoxBudget key={budget.id} budget={budget} spent={spent} progress={progress} />
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Transactions
          </Typography>
          <Stack spacing={1}>
            {transactions.map((tx) => (
              <Stack key={tx.id} direction="row" justifyContent="space-between">
                <Typography>{tx.description || 'Transaction'}</Typography>
                <Typography color="text.secondary">{format(new Date(tx.date), 'MMM d, yyyy')}</Typography>
                <Typography fontWeight={600}>${tx.amount.toFixed(2)}</Typography>
              </Stack>
            ))}
            {transactions.length === 0 && (
              <Typography color="text.secondary">No transactions yet.</Typography>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

function BoxBudget({ budget, spent, progress }: { budget: Budget; spent: number; progress: number }) {
  return (
    <div>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="body2">Category #{budget.category_id}</Typography>
        <Typography variant="body2">
          ${spent.toFixed(2)} / ${budget.amount.toFixed(2)}
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={progress} sx={{ mt: 0.5, height: 8, borderRadius: 4 }} />
    </div>
  );
}
