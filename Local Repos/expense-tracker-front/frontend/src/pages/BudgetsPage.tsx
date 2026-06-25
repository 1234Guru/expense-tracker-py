import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { budgetsApi, categoriesApi } from '../services/api';
import type { Budget, Category } from '../types';

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('monthly');

  const load = async () => {
    const [budgetRes, catRes] = await Promise.all([budgetsApi.list(), categoriesApi.list()]);
    setBudgets(budgetRes.data);
    setCategories(catRes.data.filter((c) => c.type === 'expense'));
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async () => {
    await budgetsApi.create({
      category_id: Number(categoryId),
      amount: Number(amount),
      period,
    });
    setOpen(false);
    setCategoryId('');
    setAmount('');
    await load();
  };

  const handleDelete = async (id: number) => {
    await budgetsApi.remove(id);
    await load();
  };

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name || `Category #${id}`;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4" fontWeight={700}>
          Budgets
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add Budget
        </Button>
      </Stack>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Category</TableCell>
            <TableCell>Period</TableCell>
            <TableCell>Spent / Limit</TableCell>
            <TableCell>Progress</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {budgets.map((budget) => {
            const spent = budget.spent ?? 0;
            const progress = Math.min((spent / budget.amount) * 100, 100);
            return (
              <TableRow key={budget.id}>
                <TableCell>{categoryName(budget.category_id)}</TableCell>
                <TableCell>{budget.period}</TableCell>
                <TableCell>
                  ${spent.toFixed(2)} / ${budget.amount.toFixed(2)}
                </TableCell>
                <TableCell sx={{ minWidth: 160 }}>
                  <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
                </TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleDelete(budget.id)} size="small" color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>New Budget</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <MenuItem key={c.id} value={String(c.id)}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <TextField select label="Period" value={period} onChange={(e) => setPeriod(e.target.value as 'weekly' | 'monthly')}>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
