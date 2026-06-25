import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Grid2 as Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { reportsApi } from '../services/api';
import type { ImportResult, ReportSummary } from '../types';

export default function ReportsPage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const params: Record<string, string> = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const { data } = await reportsApi.summary(params);
    setSummary(data);
  };

  useEffect(() => {
    void load();
  }, []);

  const chartData = Object.entries(summary?.by_category || {}).map(([name, value]) => ({ name, value }));

  const handleExport = async () => {
    const params: Record<string, string> = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const { data } = await reportsApi.exportCsv(params);
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'transactions.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { data } = await reportsApi.importCsv(file);
    setImportResult(data);
    await load();
    e.target.value = '';
  };

  return (
    <Stack spacing={3}>
      <Typography variant="h4" fontWeight={700}>
        Reports
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          label="Start Date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="End Date"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <Button variant="contained" onClick={load}>
          Apply Filter
        </Button>
        <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExport}>
          Export CSV
        </Button>
        <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileRef.current?.click()}>
          Import CSV
        </Button>
        <input ref={fileRef} type="file" accept=".csv" hidden onChange={handleImport} />
      </Stack>

      {importResult && (
        <Alert severity={importResult.skipped ? 'warning' : 'success'}>
          Imported {importResult.imported} rows, skipped {importResult.skipped}.
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Income</Typography>
              <Typography variant="h5">${summary?.total_income.toFixed(2) ?? '0.00'}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Expenses</Typography>
              <Typography variant="h5">${summary?.total_expense.toFixed(2) ?? '0.00'}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Transactions</Typography>
              <Typography variant="h5">{summary?.transaction_count ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ height: 400 }}>
        <CardContent sx={{ height: '100%' }}>
          <Typography variant="h6" gutterBottom>
            Expenses by Category
          </Typography>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
              <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Stack>
  );
}
