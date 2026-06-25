import { useEffect, useState } from 'react';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
import { categoriesApi, recurringApi } from '../services/api';
import type { Category, RecurringTransaction } from '../types';

export default function RecurringPage() {
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    amount: '',
    currency: 'USD',
    category_id: '',
    description: '',
    start_date: new Date().toISOString().slice(0, 10),
    frequency: 'monthly' as 'weekly' | 'monthly' | 'yearly',
  });

  const load = async () => {
    const [recRes, catRes] = await Promise.all([recurringApi.list(), categoriesApi.list()]);
    setItems(recRes.data);
    setCategories(catRes.data);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async () => {
    await recurringApi.create({
      amount: Number(form.amount),
      currency: form.currency,
      category_id: form.category_id ? Number(form.category_id) : null,
      description: form.description || null,
      start_date: form.start_date,
      frequency: form.frequency,
      is_active: true,
    });
    setOpen(false);
    await load();
  };

  const handleDelete = async (id: number) => {
    await recurringApi.remove(id);
    await load();
  };

  const categoryName = (id: number | null) =>
    categories.find((c) => c.id === id)?.name || 'Uncategorized';

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4" fontWeight={700}>
          Recurring Transactions
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add Recurring
        </Button>
      </Stack>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Description</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Frequency</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>{item.description || '-'}</TableCell>
              <TableCell>{categoryName(item.category_id)}</TableCell>
              <TableCell>
                {item.currency} {item.amount.toFixed(2)}
              </TableCell>
              <TableCell>{item.frequency}</TableCell>
              <TableCell>
                <Chip label={item.is_active ? 'Active' : 'Inactive'} color={item.is_active ? 'success' : 'default'} size="small" />
              </TableCell>
              <TableCell align="right">
                <IconButton onClick={() => handleDelete(item.id)} size="small" color="error">
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Recurring Transaction</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <TextField label="Currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
            <TextField select label="Category" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <MenuItem value="">None</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={String(c.id)}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <TextField
              label="Start Date"
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
            <TextField select label="Frequency" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value as 'weekly' | 'monthly' | 'yearly' })}>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
              <MenuItem value="yearly">Yearly</MenuItem>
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
