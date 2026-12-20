import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Users, Package, FileText, Receipt, ChartNoAxesCombined,
  Settings, Search, Plus, Bell, ArrowUpRight, ArrowDownRight, MoreHorizontal,
  Menu, X, Download, Trash2, Pencil, Check, CircleDollarSign, Wallet,
  TrendingUp, AlertTriangle, ChevronDown, Sparkles, Building2
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar
} from "recharts";

const initial = {
  customers: [
    { id: 1, name: "Aarav Traders", email: "accounts@aarav.in", phone: "+91 98765 43210", company: "Aarav Traders" },
    { id: 2, name: "Maya Studio", email: "hello@mayastudio.com", phone: "+91 99887 66554", company: "Maya Studio" },
    { id: 3, name: "Northstar Cafe", email: "finance@northstar.in", phone: "+91 91234 56789", company: "Northstar Cafe" },
    { id: 4, name: "Greenfield Works", email: "team@greenfield.in", phone: "+91 90909 80808", company: "Greenfield Works" }
  ],
  products: [
    { id: 1, name: "Premium Notebook", sku: "ST-001", price: 249, stock: 84 },
    { id: 2, name: "Desk Organizer", sku: "OF-014", price: 899, stock: 12 },
    { id: 3, name: "Cotton Tote Bag", sku: "AC-021", price: 399, stock: 6 },
    { id: 4, name: "Ceramic Mug", sku: "HM-008", price: 549, stock: 32 }
  ],
  invoices: [
    { id: 1048, customer: "Aarav Traders", date: "2026-12-18", due: "2026-12-28", amount: 24800, status: "Paid" },
    { id: 1047, customer: "Maya Studio", date: "2026-12-16", due: "2026-12-26", amount: 12450, status: "Pending" },
    { id: 1046, customer: "Northstar Cafe", date: "2026-12-14", due: "2026-12-24", amount: 8750, status: "Overdue" },
    { id: 1045, customer: "Greenfield Works", date: "2026-12-12", due: "2026-12-22", amount: 18600, status: "Paid" }
  ],
  expenses: [
    { id: 1, title: "Office supplies", category: "Operations", date: "2026-12-17", amount: 2400 },
    { id: 2, title: "Digital marketing", category: "Marketing", date: "2026-12-15", amount: 5800 },
    { id: 3, title: "Internet & utilities", category: "Utilities", date: "2026-12-12", amount: 1900 }
  ],
  business: { name: "Acme Studio", email: "hello@acmestudio.com", currency: "INR" }
};

const readStore = () => {
  try { return JSON.parse(localStorage.getItem("bizpilot-data")) || initial; }
  catch { return initial; }
};
const money = (value, currency = "INR") => new Intl.NumberFormat("en-IN", {
  style: "currency", currency, maximumFractionDigits: 0
}).format(Number(value) || 0);
const today = () => new Date().toISOString().slice(0, 10);
const nav = [
  ["Overview", LayoutDashboard], ["Customers", Users], ["Products", Package],
  ["Invoices", FileText], ["Expenses", Receipt], ["Reports", ChartNoAxesCombined],
  ["Settings", Settings]
];

function App() {
  const [data, setData] = useState(readStore);
  const [page, setPage] = useState("Overview");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => { localStorage.setItem("bizpilot-data", JSON.stringify(data)); }, [data]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const update = (key, next) => setData(d => ({ ...d, [key]: next }));
  const notify = message => { setToast(message); setModal(null); };
  const revenue = data.invoices.filter(i => i.status === "Paid").reduce((s, i) => s + Number(i.amount), 0);
  const pending = data.invoices.filter(i => i.status !== "Paid").reduce((s, i) => s + Number(i.amount), 0);
  const expenses = data.expenses.reduce((s, e) => s + Number(e.amount), 0);
  const profit = revenue - expenses;

  const addRecord = (kind, record) => {
    const key = kind.toLowerCase();
    update(key, [{ ...record, id: Date.now() }, ...data[key]]);
    notify(`${kind.slice(0, -1)} added successfully`);
  };
  const deleteRecord = (key, id) => {
    if (!confirm("Delete this record? This action cannot be undone.")) return;
    update(key, data[key].filter(item => item.id !== id));
    notify("Record deleted");
  };
  const filtered = (items, fields) => items.filter(item =>
    fields.some(field => String(item[field] ?? "").toLowerCase().includes(query.toLowerCase()))
  );
  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "bizpilot-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={20}/></div><span>bizpilot</span><button className="mobile-close" onClick={() => setMobileOpen(false)}><X/></button></div>
      <div className="workspace"><div className="workspace-icon"><Building2 size={17}/></div><div><b>{data.business.name}</b><small>Business workspace</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(([label, Icon]) => <button key={label} className={`nav-item ${page === label ? "active" : ""}`} onClick={() => {setPage(label);setQuery("");setMobileOpen(false);}}><Icon size={18}/><span>{label}</span>{label === "Invoices" && <em>{data.invoices.filter(i=>i.status!=="Paid").length}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Sparkles size={16}/></div><b>Make business simpler</b><p>Keep your daily operations organised in one place.</p><button onClick={() => setPage("Reports")}>View reports <ArrowUpRight size={14}/></button></div><div className="profile"><div className="avatar">AS</div><div><b>Admin User</b><small>Workspace owner</small></div><MoreHorizontal size={18}/></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="top-left"><button className="hamburger" onClick={()=>setMobileOpen(true)}><Menu/></button><span className="breadcrumb">Workspace <span>/</span> <b>{page}</b></span></div><div className="top-actions"><div className="searchbox"><Search size={16}/><input placeholder="Search anything..." value={query} onChange={e=>setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-btn notification" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">AS</div></div></header>

      <div className="content">
        {page === "Overview" && <Overview data={data} revenue={revenue} pending={pending} expenses={expenses} profit={profit} money={money} setPage={setPage} setModal={setModal}/>}
        {page === "Customers" && <DataPage title="Customers" subtitle="Manage your customer relationships." action="Add customer" onAdd={()=>setModal({type:"customer"})} count={data.customers.length}>
          <Table headers={["CUSTOMER","CONTACT","PHONE",""]} rows={filtered(data.customers,["name","email","phone"]).map(c=>[<div className="person-cell"><div className="mini-avatar">{c.name.slice(0,1)}</div><div><b>{c.name}</b><small>{c.company}</small></div></div>,c.email,c.phone,<RowActions onDelete={()=>deleteRecord("customers",c.id)}/>])}/>
        </DataPage>}
        {page === "Products" && <DataPage title="Products & inventory" subtitle="Keep track of your products and stock." action="Add product" onAdd={()=>setModal({type:"product"})} count={data.products.length}>
          <Table headers={["PRODUCT","SKU","UNIT PRICE","STOCK",""]} rows={filtered(data.products,["name","sku"]).map(p=>[<b>{p.name}</b>,<span className="muted">{p.sku}</span>,money(p.price),<span className={p.stock<10?"stock-low":"stock-good"}>{p.stock} units</span>,<RowActions onDelete={()=>deleteRecord("products",p.id)}/>])}/>
        </DataPage>}
        {page === "Invoices" && <DataPage title="Invoices" subtitle="Create invoices and monitor payment status." action="New invoice" onAdd={()=>setModal({type:"invoice"})} count={data.invoices.length}>
          <Table headers={["INVOICE","CUSTOMER","ISSUE DATE","AMOUNT","STATUS",""]} rows={filtered(data.invoices,["customer","status","id"]).map(i=>[<b className="invoice-id">INV-{i.id}</b>,i.customer,i.date,money(i.amount),<Status value={i.status}/>,<RowActions onDelete={()=>deleteRecord("invoices",i.id)}/>])}/>
        </DataPage>}
        {page === "Expenses" && <DataPage title="Expenses" subtitle="Record and review your business spending." action="Add expense" onAdd={()=>setModal({type:"expense"})} count={data.expenses.length}>
          <Table headers={["DESCRIPTION","CATEGORY","DATE","AMOUNT",""]} rows={filtered(data.expenses,["title","category"]).map(e=>[<b>{e.title}</b>,<span className="tag">{e.category}</span>,e.date,money(e.amount),<RowActions onDelete={()=>deleteRecord("expenses",e.id)}/>])}/>
        </DataPage>}
        {page === "Reports" && <Reports data={data} revenue={revenue} expenses={expenses} profit={profit} money={money}/>}
        {page === "Settings" && <SettingsPage business={data.business} onSave={business=>{update("business",business);notify("Business settings saved");}} onExport={exportData} onReset={()=>{if(confirm("Reset all BizPilot data to the demo data?")){setData(initial);notify("Demo data restored");}}}/>}
      </div>
    </main>
    {modal && <RecordModal type={modal.type} customers={data.customers} onClose={()=>setModal(null)} onSave={record=>addRecord(modal.type==="customer"?"customers":modal.type==="product"?"products":modal.type==="invoice"?"invoices":"expenses",record)}/>}
    {toast && <div className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}

function Overview({data,revenue,pending,expenses,profit,money,setPage,setModal}) {
  const chart = [
    {month:"Jul",income:32000,expense:18000},{month:"Aug",income:41000,expense:22000},
    {month:"Sep",income:36000,expense:19000},{month:"Oct",income:52000,expense:26000},
    {month:"Nov",income:47000,expense:24000},{month:"Dec",income:revenue,expense:expenses}
  ];
  const metrics = [
    ["Total revenue",money(revenue),"+12.8% vs last month",TrendingUp,"green"],
    ["Outstanding",money(pending),"Awaiting payment",Wallet,"blue"],
    ["Total expenses",money(expenses),"Across recorded expenses",Receipt,"orange"],
    ["Net profit",money(profit),"Revenue minus expenses",CircleDollarSign,"purple"]
  ];
  return <>
    <div className="page-heading"><div><div className="eyebrow">SUNDAY, DECEMBER 20, 2026</div><h1>Good morning, Admin <span>✦</span></h1><p>Here’s what’s happening with your business today.</p></div><button className="primary-btn" onClick={()=>setModal({type:"invoice"})}><Plus size={17}/> Create invoice</button></div>
    <div className="metric-grid">{metrics.map(([label,value,note,Icon,color])=><div className="metric-card" key={label}><div className="metric-top"><span>{label}</span><div className={`metric-icon ${color}`}><Icon size={18}/></div></div><strong>{value}</strong><small>{note}</small></div>)}</div>
    <div className="dashboard-grid"><section className="panel revenue-panel"><div className="panel-heading"><div><h2>Revenue overview</h2><p>Income and expenses over the last 6 months</p></div><button className="select-chip">Last 6 months <ChevronDown size={14}/></button></div><div className="chart-legend"><span><i className="dot revenue-dot"/> Revenue</span><span><i className="dot expense-dot"/> Expenses</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart} margin={{top:10,right:10,left:-20,bottom:0}}><defs><linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#20b486" stopOpacity={.22}/><stop offset="100%" stopColor="#20b486" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0f3" vertical={false}/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:"#98a2b3",fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#98a2b3",fontSize:11}} tickFormatter={v=>`${Math.round(v/1000)}k`}/><Tooltip formatter={v=>money(v)}/><Area type="monotone" dataKey="income" name="Revenue" stroke="#20b486" strokeWidth={2.5} fill="url(#revFill)"/><Area type="monotone" dataKey="expense" name="Expenses" stroke="#a5b4fc" strokeWidth={2} fill="none"/></AreaChart></ResponsiveContainer></div></section>
      <section className="panel quick-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Get things done faster</p></div></div><div className="quick-list"><QuickAction icon={FileText} color="mint" title="Create invoice" desc="Bill a customer" onClick={()=>setModal({type:"invoice"})}/><QuickAction icon={Users} color="blue" title="Add customer" desc="Grow your customer list" onClick={()=>setModal({type:"customer"})}/><QuickAction icon={Package} color="purple" title="Add product" desc="Update your inventory" onClick={()=>setModal({type:"product"})}/><QuickAction icon={Receipt} color="orange" title="Record expense" desc="Track business spending" onClick={()=>setModal({type:"expense"})}/></div></section>
    </div>
    <section className="panel table-panel"><div className="panel-heading"><div><h2>Recent invoices</h2><p>Keep an eye on your latest transactions</p></div><button className="text-btn" onClick={()=>setPage("Invoices")}>View all <ArrowUpRight size={15}/></button></div><Table headers={["INVOICE","CUSTOMER","DATE","AMOUNT","STATUS"]} rows={data.invoices.slice(0,4).map(i=>[<b className="invoice-id">INV-{i.id}</b>,i.customer,i.date,money(i.amount),<Status value={i.status}/>])}/></section>
    <div className="footnote"><span><i className="live-dot"/> Your workspace is up to date</span><span>BizPilot · Open-source business workspace</span></div>
  </>;
}
function QuickAction({icon:Icon,color,title,desc,onClick}) { return <button className="quick-action" onClick={onClick}><div className={`quick-icon ${color}`}><Icon size={18}/></div><div><b>{title}</b><small>{desc}</small></div><ArrowUpRight size={16} className="quick-arrow"/></button>; }
function DataPage({title,subtitle,action,onAdd,count,children}) { return <><div className="page-heading"><div><div className="eyebrow">BUSINESS MANAGEMENT</div><h1>{title}</h1><p>{subtitle}</p></div><button className="primary-btn" onClick={onAdd}><Plus size={17}/>{action}</button></div><div className="panel table-panel"><div className="list-summary"><div><b>All records</b><span>{count} total</span></div><span className="tag">Updated just now</span></div>{children}</div></>; }
function Table({headers,rows}) { return <div className="table-wrap"><table><thead><tr>{headers.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.length?rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>):<tr><td colSpan={headers.length} className="empty">No records found. Try a different search or add a record.</td></tr>}</tbody></table></div>; }
function Status({value}) { return <span className={`status ${value.toLowerCase()}`}><i/>{value}</span>; }
function RowActions({onDelete}) { return <button className="row-action" title="Delete record" onClick={onDelete}><Trash2 size={15}/></button>; }

function Reports({data,revenue,expenses,profit,money}) {
  const categories = Object.entries(data.expenses.reduce((a,e)=>(a[e.category]=(a[e.category]||0)+Number(e.amount),a),{})).map(([name,total])=>({name,total}));
  return <><div className="page-heading"><div><div className="eyebrow">BUSINESS INSIGHTS</div><h1>Reports & analytics</h1><p>A clear picture of your business performance.</p></div></div><div className="metric-grid report-metrics">{[["Collected revenue",money(revenue)],["Recorded expenses",money(expenses)],["Net profit",money(profit)]].map(([a,b])=><div className="metric-card" key={a}><span>{a}</span><strong>{b}</strong><small>Based on current records</small></div>)}</div><div className="dashboard-grid"><section className="panel revenue-panel"><div className="panel-heading"><div><h2>Expense breakdown</h2><p>Spending by category</p></div></div><div className="report-bars">{categories.length?categories.map(c=><div className="bar-row" key={c.name}><div><b>{c.name}</b><span>{money(c.total)}</span></div><div className="bar-track"><i style={{width:`${Math.max(4,c.total/Math.max(...categories.map(x=>x.total))*100)}%`}}/></div></div>):<p className="empty">Add expenses to see a breakdown.</p>}</div></section><section className="panel quick-panel"><div className="panel-heading"><div><h2>Business snapshot</h2><p>Current workspace totals</p></div></div><div className="snapshot"><div><span>Customers</span><b>{data.customers.length}</b></div><div><span>Products</span><b>{data.products.length}</b></div><div><span>Invoices</span><b>{data.invoices.length}</b></div><div><span>Low stock items</span><b className="warning-text">{data.products.filter(p=>p.stock<10).length}</b></div></div></section></div></>;
}
function SettingsPage({business,onSave,onExport,onReset}) {
  const [form,setForm]=useState(business);
  useEffect(()=>setForm(business),[business]);
  return <><div className="page-heading"><div><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Manage your business workspace details and data.</p></div></div><div className="settings-grid"><section className="panel settings-panel"><h2>Business profile</h2><p>These details identify your workspace.</p><form onSubmit={e=>{e.preventDefault();onSave(form);}}><label>Business name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Business email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Currency<select value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})}><option value="INR">INR — Indian Rupee</option><option value="USD">USD — US Dollar</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — Pound Sterling</option></select></label><button className="primary-btn" type="submit">Save changes</button></form></section><section className="panel settings-panel"><h2>Data management</h2><p>Your records are stored locally in this browser.</p><div className="data-action"><div><b>Export your data</b><small>Download a JSON backup of your workspace.</small></div><button className="secondary-btn" onClick={onExport}><Download size={15}/> Export</button></div><div className="data-action"><div><b>Restore demo data</b><small>Replace your current data with sample records.</small></div><button className="secondary-btn danger-btn" onClick={onReset}>Reset data</button></div><div className="privacy-note"><AlertTriangle size={17}/><span>Clearing browser data may remove your records. Export a backup regularly.</span></div></section></div></>;
}

function RecordModal({type,customers,onClose,onSave}) {
  const [form,setForm]=useState({date:today(),due:today(),status:"Pending",category:"Operations",stock:0,amount:""});
  const set=(key,value)=>setForm(f=>({...f,[key]:value}));
  const configs = {
    customer:{title:"Add customer",fields:[["name","Customer name","text",true],["email","Email address","email",true],["phone","Phone number","tel",false],["company","Company","text",false]]},
    product:{title:"Add product",fields:[["name","Product name","text",true],["sku","SKU","text",true],["price","Unit price","number",true],["stock","Available stock","number",true]]},
    invoice:{title:"Create invoice",fields:[["customer","Customer","select",true],["date","Issue date","date",true],["due","Due date","date",true],["amount","Invoice amount","number",true],["status","Payment status","selectStatus",true]]},
    expense:{title:"Add expense",fields:[["title","Expense description","text",true],["category","Category","category",true],["date","Expense date","date",true],["amount","Amount","number",true]]}
  };
  const config=configs[type];
  const submit=e=>{e.preventDefault();const record={...form};["price","stock","amount"].forEach(k=>{if(record[k]!==undefined)record[k]=Number(record[k]);});if(type==="invoice")record.id=Date.now().toString().slice(-5);onSave(record);};
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div className="modal"><div className="modal-head"><div><span className="eyebrow">NEW RECORD</span><h2>{config.title}</h2></div><button className="icon-btn" onClick={onClose}><X size={19}/></button></div><form onSubmit={submit}><div className="form-grid">{config.fields.map(([key,label,input,required])=><label key={key} className={input==="text"&&key==="name"?"full":""}>{label}{input==="select"?<select required value={form[key]||""} onChange={e=>set(key,e.target.value)}><option value="">Choose customer</option>{customers.map(c=><option key={c.id}>{c.name}</option>)}</select>:input==="selectStatus"?<select value={form[key]} onChange={e=>set(key,e.target.value)}><option>Pending</option><option>Paid</option><option>Overdue</option></select>:input==="category"?<select value={form[key]} onChange={e=>set(key,e.target.value)}><option>Operations</option><option>Marketing</option><option>Utilities</option><option>Travel</option><option>Payroll</option><option>Other</option></select>:<input required={required} type={input} min={input==="number"?0:undefined} value={form[key]??""} onChange={e=>set(key,e.target.value)} placeholder={label}/>}</label>)}</div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button type="submit" className="primary-btn"><Plus size={16}/> Save record</button></div></form></div></div>;
}
