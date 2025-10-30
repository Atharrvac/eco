import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/contexts/RoleContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Users, TrendingUp, IndianRupee, ClipboardList, CheckCircle2 } from 'lucide-react';

interface Assignment { id: string; userEmail: string; address: string; date: string; status: 'pending'|'assigned'|'picked'|'completed'; collector?: string }
const KEY = 'eco_admin_assignments_v1';

function load(): Assignment[] { try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) as Assignment[] : []; } catch { return []; } }
function save(v: Assignment[]) { localStorage.setItem(KEY, JSON.stringify(v)); }

const seed: Assignment[] = [
  { id: 'b1', userEmail: 'user1@example.com', address: 'Andheri West', date: new Date().toISOString(), status: 'pending' },
  { id: 'b2', userEmail: 'user2@example.com', address: 'Bandra East', date: new Date().toISOString(), status: 'pending' },
];

const Admin = () => {
  const { user, loading } = useAuth();
  const { isAdmin } = useRole();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState<Assignment[]>(() => { const v = load(); if (v.length === 0) { localStorage.setItem(KEY, JSON.stringify(seed)); return seed; } return v; });

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);
  useEffect(() => { if (!isAdmin) navigate('/'); }, [isAdmin, navigate]);
  useEffect(() => { save(items); }, [items]);

  const kpis = useMemo(() => ({
    users: 1280,
    pickups: items.length,
    revenue: 45230, // mock INR
    completionRate: Math.round((items.filter(i => i.status === 'completed').length / Math.max(1, items.length)) * 100),
  }), [items]);

  const assign = (id: string, name: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, status: 'assigned', collector: name } : i));
  const markPicked = (id: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, status: 'picked' } : i));
  const markCompleted = (id: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, status: 'completed' } : i));

  return (
    <div className="container mx-auto p-4 sm:p-6 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center justify-between"><div className="text-muted-foreground">Users</div><div className="text-2xl font-bold flex items-center gap-2"><Users className="w-5 h-5"/>{kpis.users}</div></Card>
        <Card className="p-4 flex items-center justify-between"><div className="text-muted-foreground">Pickups</div><div className="text-2xl font-bold flex items-center gap-2"><ClipboardList className="w-5 h-5"/>{kpis.pickups}</div></Card>
        <Card className="p-4 flex items-center justify-between"><div className="text-muted-foreground">Revenue</div><div className="text-2xl font-bold flex items-center gap-2"><IndianRupee className="w-5 h-5"/>{kpis.revenue}</div></Card>
        <Card className="p-4 flex items-center justify-between"><div className="text-muted-foreground">Completion</div><div className="text-2xl font-bold flex items-center gap-2"><TrendingUp className="w-5 h-5"/>{kpis.completionRate}%</div></Card>
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Assignments</h2><Button variant="outline" onClick={() => toast({ title: 'Refreshed' })}>Refresh</Button></div>
        {items.length === 0 ? (
          <div className="text-sm text-muted-foreground">No assignments</div>
        ) : items.map(i => (
          <div key={i.id} className="p-3 border rounded flex items-center gap-3 justify-between">
            <div>
              <div className="font-medium">{i.userEmail}</div>
              <div className="text-xs text-muted-foreground">{i.address} • {new Date(i.date).toLocaleString()}</div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{i.status}</Badge>
              {i.collector && <Badge variant="outline">{i.collector}</Badge>}
              {i.status === 'pending' && (
                <>
                  <Button size="sm" onClick={() => assign(i.id, 'Collector A')}>Assign A</Button>
                  <Button size="sm" variant="outline" onClick={() => assign(i.id, 'Collector B')}>Assign B</Button>
                </>
              )}
              {i.status === 'assigned' && (
                <Button size="sm" onClick={() => markPicked(i.id)}>Mark Picked</Button>
              )}
              {i.status === 'picked' && (
                <Button size="sm" className="gap-1" onClick={() => markCompleted(i.id)}><CheckCircle2 className="w-4 h-4"/>Complete</Button>
              )}
            </div>
          </div>
        ))}
      </Card>

      <Card className="p-4">
        <h2 className="font-semibold mb-2">Users</h2>
        <div className="text-sm text-muted-foreground">Connect database to manage real users. This is a local-only view.</div>
      </Card>
    </div>
  );
};

export default Admin;
