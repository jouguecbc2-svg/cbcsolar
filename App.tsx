
import React, { useState, useEffect, useMemo } from 'react';
import { Project, ProjectStatus, User, UserRole } from './types';
import ProjectForm from './components/ProjectForm';
import ProjectTable from './components/ProjectTable';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import SettingsModal from './components/SettingsModal';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { 
  Search, Plus, Filter, Zap, LogOut, Settings, XCircle, Lock, ChevronDown, X, Info, CloudSync, Database, ExternalLink, AlertTriangle
} from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [editingProject, setEditingProject] = useState<Project | undefined>();
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'ALL'>('ALL');
  const [vendedorFilter, setVendedorFilter] = useState('Todos');
  const [isFilterPanelVisible, setIsFilterPanelVisible] = useState(false);

  // Mapeamento COMPLETO para o banco de dados (Postgres usa snake_case por padrão)
  const mapToDB = (data: any) => ({
    cliente: data.cliente,
    vendedor: data.vendedor,
    kwp: data.kwp,
    placas: data.placas,
    inversor: data.inversor,
    forma_pg: data.formaPg,
    valor: data.valor,
    telefone: data.telefone,
    local: data.local,
    contrato: data.contrato,
    data_contrato: data.dataContrato,
    limite_obra: data.limiteObra,
    informacao: data.informacao,
    chegada_placas: data.chegadaPlacas,
    data_obra: data.dataObra,
    conclusao: data.conclusao,
    app: data.app,
    equipe: data.equipe,
    entrega_projeto: data.entregaProjeto,
    solicitacao_vistoria: data.solicitacaoVistoria,
    homolog: data.homolog,
    status: data.status,
  });

  const mapFromDB = (data: any): Project => ({
    id: data.id,
    cliente: data.cliente || '',
    vendedor: data.vendedor || '',
    kwp: data.kwp || '',
    placas: data.placas || '',
    inversor: data.inversor || '',
    formaPg: data.forma_pg || '',
    valor: data.valor || '',
    telefone: data.telefone || '',
    local: data.local || '',
    contrato: data.contrato || '',
    dataContrato: data.data_contrato || '',
    limiteObra: data.limite_obra || '',
    informacao: data.informacao || '',
    chegadaPlacas: data.chegada_placas || '',
    dataObra: data.data_obra || '',
    conclusao: data.conclusao || '',
    app: data.app || '',
    equipe: data.equipe || '',
    entregaProjeto: data.entrega_projeto || '',
    solicitacaoVistoria: data.solicitacao_vistoria || '',
    homolog: data.homolog || '',
    status: (data.status as ProjectStatus) || ProjectStatus.WAITING_INSTALLATION,
    createdAt: data.created_at ? new Date(data.created_at).getTime() : Date.now(),
  });

  useEffect(() => {
    const init = async () => {
      const savedUsers = localStorage.getItem('solar_users_v1');
      let loadedUsers: User[] = savedUsers ? JSON.parse(savedUsers) : [{ id: '1', username: 'admin', password: '123', role: UserRole.ADMIN }];
      setUsers(loadedUsers);

      const savedAuth = localStorage.getItem('solar_auth_user');
      if (savedAuth) {
        const user = loadedUsers.find((u: User) => u.username === savedAuth);
        if (user) {
          setIsAuthenticated(true);
          setCurrentUser(user);
        }
      }
      if (isSupabaseConfigured()) {
        fetchProjects();
      }
    };
    init();
  }, []);

  const fetchProjects = async () => {
    if (!isSupabaseConfigured()) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setProjects(data ? data.map(mapFromDB) : []);
    } catch (err) {
      console.error('Erro ao buscar projetos:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProject = async (formData: Omit<Project, 'id' | 'createdAt'>) => {
    try {
      const dbData = mapToDB(formData);
      if (editingProject) {
        const { error } = await supabase
          .from('projects')
          .update(dbData)
          .eq('id', editingProject.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('projects')
          .insert([dbData]);
        if (error) throw error;
      }
      fetchProjects();
      setIsFormOpen(false);
    } catch (err) {
      alert('Erro ao salvar no Supabase. Certifique-se de que a tabela "projects" foi criada no SQL Editor.');
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      if (error) throw error;
      fetchProjects();
      setProjectToDelete(null);
    } catch (err) {
      alert('Erro ao deletar projeto.');
    }
  };

  const handleUpdateStatus = async (id: string, status: ProjectStatus) => {
    try {
      const { error } = await supabase
        .from('projects')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
      fetchProjects();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username === loginUser && u.password === loginPass);
    if (user) {
      setIsAuthenticated(true);
      setCurrentUser(user);
      localStorage.setItem('solar_auth_user', user.username);
      setLoginError('');
    } else {
      setLoginError('Usuário ou senha incorretos.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('solar_auth_user');
  };

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchesSearch = `${p.cliente} ${p.vendedor} ${p.local} ${p.contrato}`.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesVendedor = vendedorFilter === 'Todos' || p.vendedor === vendedorFilter;
      return matchesSearch && matchesStatus && matchesVendedor;
    });
  }, [projects, searchTerm, statusFilter, vendedorFilter]);

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
          <div className="bg-sky-600 p-8 text-white flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tighter">CONFIGURAÇÃO PENDENTE</h1>
              <p className="text-xs font-bold opacity-80 uppercase mt-1 tracking-widest">Solar Manager Pro + Supabase Cloud</p>
            </div>
            <Database size={48} className="opacity-20" />
          </div>
          <div className="p-8 space-y-8">
            <div className="flex gap-4 p-4 bg-amber-50 rounded-2xl border border-amber-100">
              <AlertTriangle className="text-amber-500 shrink-0" size={24} />
              <p className="text-sm text-amber-900 font-medium">
                As chaves de API não parecem estar corretas no arquivo <b>lib/supabase.ts</b>.
              </p>
            </div>
            <div className="pt-6 border-t border-slate-100 flex justify-center">
              <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg">
                Painel Supabase <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in duration-500">
          <div className="bg-sky-600 p-8 text-center text-white">
            <div className="inline-block p-4 bg-white/20 rounded-2xl mb-4"><Lock size={32} /></div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">SOLAR MANAGER PRO</h1>
            <p className="text-[10px] font-bold opacity-60 tracking-widest mt-2 uppercase">Login do Sistema Cloud</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-6">
            {loginError && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100 flex items-center gap-2 animate-pulse"><XCircle size={16}/> {loginError}</div>}
            <div className="space-y-4">
              <input type="text" placeholder="Usuário" value={loginUser} onChange={e => setLoginUser(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:ring-2 focus:ring-sky-500/20" required />
              <input type="password" placeholder="Senha" value={loginPass} onChange={e => setLoginPass(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:ring-2 focus:ring-sky-500/20" required />
            </div>
            <button type="submit" className="w-full bg-sky-600 text-white font-black py-4 rounded-xl shadow-lg hover:bg-sky-700 transition-all uppercase tracking-widest text-xs">Entrar no Sistema</button>
            <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-widest justify-center">
              <Info size={12} /> admin / 123
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-lg">
        <div className="max-w-[1700px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap size={20} className="text-sky-400 fill-sky-400" />
            <h1 className="text-lg font-black uppercase tracking-tighter">SOLAR MANAGER</h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={fetchProjects} className={`p-2 bg-white/10 hover:bg-white/20 rounded-lg text-sky-400 transition-all ${isLoading ? 'animate-spin' : ''}`} title="Sincronizar">
              <CloudSync size={20} />
            </button>
            <button onClick={() => { setEditingProject(undefined); setIsFormOpen(true); }} className="bg-sky-600 hover:bg-sky-500 px-4 py-2 rounded-lg flex items-center gap-2 font-bold text-xs uppercase tracking-widest shadow-lg">
              <Plus size={16}/> Novo Registro
            </button>
            <div className="w-[1px] h-6 bg-white/20 mx-2"></div>
            {currentUser?.role === UserRole.ADMIN && <button onClick={() => setIsSettingsOpen(true)} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-sky-400 transition-colors"><Settings size={20} /></button>}
            <button onClick={handleLogout} className="p-2 hover:bg-red-500/20 rounded-lg text-slate-400 hover:text-red-400 transition-colors"><LogOut size={20} /></button>
          </div>
        </div>
      </header>

      <main className="max-w-[1700px] mx-auto w-full p-6 space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Pesquisar no banco de dados..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-medium text-sm focus:ring-2 focus:ring-sky-500/20" />
          </div>
          <button onClick={() => setIsFilterPanelVisible(!isFilterPanelVisible)} className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-all ${isFilterPanelVisible ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-600 border-slate-200 hover:border-sky-500'}`}>
            <Filter size={14}/> Filtros {isFilterPanelVisible ? <X size={14}/> : <ChevronDown size={14}/>}
          </button>
        </div>

        {isFilterPanelVisible && (
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-4 duration-300">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vendedor</label>
              <select value={vendedorFilter} onChange={e => setVendedorFilter(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs outline-none">
                <option value="Todos">Todos</option>
                {Array.from(new Set(projects.map(p => p.vendedor))).filter(Boolean).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs outline-none">
                <option value="ALL">Todos</option>
                {Object.values(ProjectStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
            <CloudSync size={40} className="text-sky-500 animate-spin mb-4" />
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Sincronizando...</p>
          </div>
        ) : (
          <ProjectTable 
            projects={filteredProjects} 
            onEdit={p => { setEditingProject(p); setIsFormOpen(true); }} 
            onStatusChange={handleUpdateStatus} 
            onDelete={id => setProjectToDelete(projects.find(p => p.id === id) || null)} 
            onSchedule={() => {}} 
          />
        )}
      </main>

      {isFormOpen && <ProjectForm initialData={editingProject} onSubmit={handleSaveProject} onClose={() => setIsFormOpen(false)} />}
      {isSettingsOpen && currentUser && <SettingsModal currentUser={currentUser} users={users} onAddUser={u => setUsers(prev => [...prev, { ...u, id: crypto.randomUUID() }])} onDeleteUser={id => setUsers(prev => prev.filter(u => u.id !== id))} onClose={() => setIsSettingsOpen(false)} />}
      {projectToDelete && <ConfirmDeleteModal projectName={projectToDelete.cliente} onConfirm={() => handleDeleteProject(projectToDelete.id)} onCancel={() => setProjectToDelete(null)} />}
    </div>
  );
};

export default App;
