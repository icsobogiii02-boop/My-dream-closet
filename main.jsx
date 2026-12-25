import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  House, Shirt, Heart, Sparkles, UserRound, Plus, Search, SlidersHorizontal,
  ChevronDown, ChevronRight, ArrowLeft, X, Upload, Trash2, Pencil, WandSparkles,
  Bookmark, CloudSun, Sun, Snowflake, Leaf, Camera, RotateCcw, Check, Shirt as ShirtIcon
} from "lucide-react";
import "./styles.css";

const CATEGORIES = {
  Jewelry: ["Necklaces", "Earrings", "Bracelets", "Rings"],
  Accessories: ["Bags", "Belts", "Scarves", "Hats", "Sunglasses"],
  Tops: ["T-shirts", "Blouses", "Shirts", "Sweaters", "Hoodies", "Tank tops"],
  Bottoms: ["Jeans", "Trousers", "Shorts", "Skirts", "Leggings"],
  Dresses: ["Mini dresses", "Midi dresses", "Maxi dresses"],
  Jackets: ["Coats", "Blazers", "Leather jackets", "Light jackets"],
  Shoes: ["Sneakers", "Boots", "Heels", "Sandals", "Flats"]
};
const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const OCCASIONS = ["Casual", "School", "Party", "Elegant", "Sport", "Date", "Other"];
const NAV = [
  { id: "Home", Icon: House },
  { id: "Closet", Icon: Shirt },
  { id: "My Outfits", Icon: Heart },
  { id: "Try it on", Icon: Sparkles },
  { id: "Profile", Icon: UserRound }
];
const starter = [
  {id:"demo1",name:"Cream knit sweater",category:"Tops",type:"Sweaters",color:"Cream",seasons:["Autumn","Winter","Spring"],brand:"",image:"",favorite:true},
  {id:"demo2",name:"Blue straight jeans",category:"Bottoms",type:"Jeans",color:"Blue",seasons:["Spring","Summer","Autumn"],brand:"",image:"",favorite:false},
  {id:"demo3",name:"White sneakers",category:"Shoes",type:"Sneakers",color:"White",seasons:["Spring","Summer","Autumn"],brand:"",image:"",favorite:false},
  {id:"demo4",name:"Black shoulder bag",category:"Accessories",type:"Bags",color:"Black",seasons:["Spring","Summer","Autumn","Winter"],brand:"",image:"",favorite:false},
  {id:"demo5",name:"Pink cardigan",category:"Tops",type:"Sweaters",color:"Pink",seasons:["Spring","Autumn"],brand:"",image:"",favorite:false},
  {id:"demo6",name:"Black blazer",category:"Jackets",type:"Blazers",color:"Black",seasons:["Spring","Autumn","Winter"],brand:"",image:"",favorite:false}
];
const uid = () => Math.random().toString(36).slice(2,10);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

function App() {
  const [page,setPage] = useState("Home");
  const [items,setItems] = useState(() => read("wardrobe-items", starter));
  const [outfits,setOutfits] = useState(() => read("wardrobe-outfits", []));
  const [modal,setModal] = useState("");
  const [editing,setEditing] = useState(null);
  const [query,setQuery] = useState("");
  const [filterCategory,setFilterCategory] = useState("All categories");
  const [filterSeason,setFilterSeason] = useState("All seasons");
  const [activeCategory,setActiveCategory] = useState("Tops");
  const [selected,setSelected] = useState([]);
  const [outfitName,setOutfitName] = useState("");
  const [occasion,setOccasion] = useState("Casual");
  const [weather,setWeather] = useState("18");
  const [style,setStyle] = useState("Everyday");
  const [seedItem,setSeedItem] = useState("");
  const [generated,setGenerated] = useState([]);
  const [toast,setToast] = useState("");
  const [profileName,setProfileName] = useState(() => read("wardrobe-profile","My Wardrobe"));
  const fileRef = useRef(null);

  useEffect(()=>localStorage.setItem("wardrobe-items",JSON.stringify(items)),[items]);
  useEffect(()=>localStorage.setItem("wardrobe-outfits",JSON.stringify(outfits)),[outfits]);
  useEffect(()=>localStorage.setItem("wardrobe-profile",JSON.stringify(profileName)),[profileName]);
  useEffect(()=>{ if(toast){const t=setTimeout(()=>setToast(""),2600);return()=>clearTimeout(t)} },[toast]);

  const addItem = (item) => {
    setItems(prev => editing ? prev.map(x=>x.id===editing.id?{...item,id:editing.id}:x) : [{...item,id:uid()},...prev]);
    setModal(""); setEditing(null); setToast(editing?"Item updated":"Added to your closet");
  };
  const removeItem = id => { setItems(prev=>prev.filter(x=>x.id!==id)); setSelected(prev=>prev.filter(x=>x!==id)); setToast("Item deleted"); };
  const toggleFavorite = id => setItems(prev=>prev.map(x=>x.id===id?{...x,favorite:!x.favorite}:x));
  const saveOutfit = (ids, name, occ) => {
    const valid = ids.filter(id=>items.some(x=>x.id===id));
    if(!valid.length){setToast("Choose at least one item first");return}
    setOutfits(prev=>[{id:uid(),name:name||`${occ} outfit`,occasion:occ,items:valid,createdAt:Date.now()},...prev]);
    setSelected([]);setOutfitName("");setModal("");setToast("Outfit saved");
  };
  const filteredItems = useMemo(()=>items.filter(x=>{
    const q=query.toLowerCase();
    const matchesText=[x.name,x.category,x.type,x.color,x.brand].join(" ").toLowerCase().includes(q);
    const matchesCat=filterCategory==="All categories"||x.category===filterCategory;
    const matchesSeason=filterSeason==="All seasons"||x.seasons?.includes(filterSeason);
    return matchesText&&matchesCat&&matchesSeason;
  }),[items,query,filterCategory,filterSeason]);

  const generateLooks = () => {
    let pool=items.filter(x=>!seedItem||x.id===seedItem||true);
    if(weather && Number(weather)<=8) pool=pool.filter(x=>x.category!=="Sandals");
    if(weather && Number(weather)>=24) pool=pool.filter(x=>!(x.category==="Jackets"&&x.type==="Coats"));
    if(seedItem){const chosen=items.find(x=>x.id===seedItem); if(chosen) pool=[chosen,...pool.filter(x=>x.id!==seedItem)];}
    if(!pool.length){setGenerated([]);setToast("Add some clothes to your Closet first");return}
    const groups=["Tops","Bottoms","Dresses","Jackets","Shoes","Accessories","Jewelry"];
    const looks=[];
    for(let n=0;n<3;n++){
      const picked=[];
      const addFrom=(cat)=>{const arr=pool.filter(x=>x.category===cat&&!picked.includes(x.id));if(arr.length)picked.push(arr[(n+arr.length-1)%arr.length].id)};
      if(seedItem){picked.push(seedItem)}
      if(!picked.some(id=>items.find(x=>x.id===id)?.category==="Dresses")){
        addFrom("Tops");addFrom("Bottoms");
      }
      addFrom("Jackets");addFrom("Shoes");addFrom("Accessories");addFrom("Jewelry");
      if(!picked.length) groups.forEach(addFrom);
      looks.push({id:`suggestion-${n}`,name:[`${style} look`,`Fresh ${occasion.toLowerCase()} look`,`Easy ${occasion.toLowerCase()} outfit`][n],items:[...new Set(picked)]});
    }
    setGenerated(looks);setModal("generator-results");
  };

  const startCreate = () => {setSelected([]);setActiveCategory("Tops");setModal("create");};
  const itemById = id=>items.find(x=>x.id===id);
  const nav = <nav className="bottom-nav">{NAV.map(({id,Icon})=><button key={id} className={page===id?"nav-item active":"nav-item"} onClick={()=>{setPage(id);setModal("");}}><Icon size={20} strokeWidth={1.7}/><span>{id}</span></button>)}</nav>;

  return <div className="app-shell">
    <header className="topbar"><div className="brand" onClick={()=>setPage("Home")}>WARDROBE <span>♡</span></div><div className="top-actions"><span className="tiny-label">YOUR PERSONAL STYLE SPACE</span><button className="icon-btn" onClick={()=>setToast("You're all caught up")} aria-label="Notifications">♡</button></div></header>
    <main className="main-content">
      {page==="Home"&&<Home items={items} outfits={outfits} onCreate={startCreate} onGenerator={()=>setModal("generator")} onOpenOutfits={()=>setPage("My Outfits")} onOpenCloset={()=>setPage("Closet")} onItem={id=>{setEditing(itemById(id));setModal("item")}}/>}
      {page==="Closet"&&<section>
        <PageHeading title="My Closet" subtitle={`${items.length} pieces in your wardrobe`} action={<button className="primary small" onClick={()=>{setEditing(null);setModal("item")}}><Plus size={16}/> Add item</button>}/>
        <div className="search-row"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your closet..."/></div><button className="filter-btn" onClick={()=>setModal("filters")}><SlidersHorizontal size={18}/></button></div>
        <div className="filter-chips"><span className="chip">{filterSeason}</span><span className="chip">{filterCategory}</span><button className="text-button" onClick={()=>{setFilterSeason("All seasons");setFilterCategory("All categories");setQuery("")}}>Reset</button></div>
        <div className="category-pills">{Object.keys(CATEGORIES).map(c=><button className={filterCategory===c?"pill selected":"pill"} onClick={()=>setFilterCategory(filterCategory===c?"All categories":c)} key={c}>{c}</button>)}</div>
        {filteredItems.length?<div className="item-grid">{filteredItems.map(item=><ItemCard key={item.id} item={item} onFavorite={toggleFavorite} onClick={()=>{setEditing(item);setModal("item")}}/>)}</div>:<Empty title="Nothing here yet" text="Add your first clothing item or change your filters." action={()=>setModal("item")} label="Add item"/>}
      </section>}
      {page==="My Outfits"&&<section><PageHeading title="My Outfits" subtitle="Your saved looks, all in one place." action={<button className="primary small" onClick={startCreate}><Plus size={16}/> Create</button>}/><div className="category-pills wrap">{["All",...OCCASIONS].map(c=><button key={c} className={occasion===c?"pill selected":"pill"} onClick={()=>setOccasion(c)}>{c}</button>)}</div><OutfitGrid outfits={outfits.filter(o=>occasion==="All"||o.occasion===occasion)} itemById={itemById} onDelete={id=>setOutfits(p=>p.filter(o=>o.id!==id))}/></section>}
      {page==="Try it on"&&<section><PageHeading title="Try it on" subtitle="Preview your saved outfit on a virtual look."/><div className="try-card"><div className="try-visual"><div className="try-silhouette">✧</div><div><b>Virtual try-on</b><p>Choose an outfit to preview it here.</p></div></div><div className="try-controls"><label>Choose a saved outfit<select id="tryout" onChange={e=>setSelected(outfits.find(o=>o.id===e.target.value)?.items||[])}><option value="">Select an outfit</option>{outfits.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select></label><div className="mini-items">{selected.map(id=><TinyItem key={id} item={itemById(id)}/>)}</div><p className="muted small-text">A realistic model-based try-on needs a dedicated image-generation service. This preview shows the selected pieces until that integration is added.</p></div></div></section>}
      {page==="Profile"&&<section><PageHeading title="Profile" subtitle="Your personal fashion space."/><div className="profile-card"><div className="avatar">♡</div><label className="field-label">Your name<input value={profileName} onChange={e=>setProfileName(e.target.value)} /></label><div className="stats"><div><b>{outfits.length}</b><span>Outfits</span></div><div><b>{items.length}</b><span>Items</span></div><div><b>{items.filter(x=>x.favorite).length}</b><span>Favorites</span></div></div></div><div className="settings-list"><button onClick={()=>setPage("Closet")}>My Closet <ChevronRight/></button><button onClick={()=>setPage("My Outfits")}>Saved Outfits <ChevronRight/></button><button onClick={()=>setToast("Settings will be added in a later version")}>Settings <ChevronRight/></button><button onClick={()=>setToast("Wardrobe app · Version 1.0")}>About the app <ChevronRight/></button></div><p className="muted small-text">Your items and outfits are currently saved in this browser on this device. Set up cloud sync before using multiple devices.</p></section>}
    </main>
    {nav}
    {modal==="item"&&<ItemModal initial={editing} onClose={()=>{setModal("");setEditing(null)}} onSave={addItem} onDelete={removeItem}/>}
    {modal==="filters"&&<Modal title="Filter your closet" onClose={()=>setModal("")}><label className="field-label">Season<select value={filterSeason} onChange={e=>setFilterSeason(e.target.value)}><option>All seasons</option>{SEASONS.map(s=><option key={s}>{s}</option>)}</select></label><label className="field-label">Category<select value={filterCategory} onChange={e=>setFilterCategory(e.target.value)}><option>All categories</option>{Object.keys(CATEGORIES).map(c=><option key={c}>{c}</option>)}</select></label><button className="primary full" onClick={()=>setModal("")}>Apply filters</button></Modal>}
    {modal==="create"&&<Modal title="Create Outfit" onClose={()=>setModal("")} wide><div className="builder-top"><div><span className="eyebrow">YOUR OUTFIT</span><h3>{selected.length} pieces selected</h3></div><button className="text-button" onClick={()=>setSelected([])}>Clear</button></div><div className="selected-strip">{selected.length?selected.map(id=><TinyItem key={id} item={itemById(id)} onRemove={()=>setSelected(p=>p.filter(x=>x!==id))}/>):<span className="muted">Select pieces from your closet below.</span>}</div><div className="category-pills wrap">{Object.keys(CATEGORIES).map(c=><button key={c} className={activeCategory===c?"pill selected":"pill"} onClick={()=>setActiveCategory(c)}>{c}</button>)}</div><div className="item-grid compact">{items.filter(x=>x.category===activeCategory).map(item=><ItemCard key={item.id} item={item} selected={selected.includes(item.id)} onClick={()=>setSelected(p=>p.includes(item.id)?p.filter(x=>x!==item.id):[...p,item.id])}/>)}</div><label className="field-label">Outfit name<input value={outfitName} onChange={e=>setOutfitName(e.target.value)} placeholder="e.g. Coffee with friends"/></label><label className="field-label">Occasion<select value={occasion==="All"?"Casual":occasion} onChange={e=>setOccasion(e.target.value)}>{OCCASIONS.map(o=><option key={o}>{o}</option>)}</select></label><button className="primary full" onClick={()=>saveOutfit(selected,outfitName,occasion==="All"?"Casual":occasion)}>Save outfit</button></Modal>}
    {modal==="generator"&&<Modal title="AI Outfit Generator" onClose={()=>setModal("")}><div className="ai-intro"><Sparkles size={24}/><p>Get three outfit ideas using only the pieces in your own closet.</p></div><label className="field-label">Occasion<select value={occasion==="All"?"Casual":occasion} onChange={e=>setOccasion(e.target.value)}>{OCCASIONS.map(o=><option key={o}>{o}</option>)}</select></label><label className="field-label">Temperature (°C)<input type="number" value={weather} onChange={e=>setWeather(e.target.value)}/></label><label className="field-label">Style<select value={style} onChange={e=>setStyle(e.target.value)}>{["Everyday","Elegant","Minimal","Sporty","Trendy","Cozy"].map(s=><option key={s}>{s}</option>)}</select></label><label className="field-label">Build around an item (optional)<select value={seedItem} onChange={e=>setSeedItem(e.target.value)}><option value="">No specific item</option>{items.map(i=><option value={i.id} key={i.id}>{i.name}</option>)}</select></label><button className="primary full" onClick={generateLooks}><Sparkles size={16}/> Generate 3 looks</button><p className="muted small-text">This first version uses wardrobe rules, not a connected generative AI model. Live weather and true AI styling can be connected in a later step.</p></Modal>}
    {modal==="generator-results"&&<Modal title="Your outfit ideas" onClose={()=>setModal("")} wide><div className="suggestion-list">{generated.map((look,i)=><div className="suggestion" key={look.id}><div className="suggestion-head"><div><span className="eyebrow">LOOK 0{i+1}</span><h3>{look.name}</h3></div><button className="primary small" onClick={()=>saveOutfit(look.items,look.name,occasion==="All"?"Casual":occasion)}>Save</button></div><div className="suggestion-items">{look.items.map(id=><TinyItem key={id} item={itemById(id)}/>)}</div></div>)}</div></Modal>}
    {toast&&<div className="toast">{toast}</div>}
  </div>;
}

function PageHeading({title,subtitle,action}){return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>}
function Home({items,outfits,onCreate,onGenerator,onOpenOutfits,onOpenCloset,onItem}){return <section className="home-page"><div className="welcome"><span className="eyebrow">A LITTLE SPACE FOR YOUR STYLE</span><h1>Style starts here<span>♡</span></h1><p>Your wardrobe, your outfits, your way.</p></div><button className="create-hero" onClick={onCreate}><span className="plus-circle"><Plus size={24}/></span><span><b>Create Outfit</b><small>Put together your next look</small></span><ChevronRight/></button><button className="ai-banner" onClick={onGenerator}><span className="ai-icon"><Sparkles/></span><span><b>AI Stylist</b><small>Three outfit ideas from your closet</small></span><ChevronRight/></button><div className="section-title"><h2>Your latest outfits</h2><button onClick={onOpenOutfits}>See all <ChevronRight size={15}/></button></div>{outfits.length?<div className="horizontal-cards">{outfits.slice(0,5).map(o=><div className="home-outfit" key={o.id} onClick={onOpenOutfits}><div className="outfit-thumbs">{o.items.slice(0,3).map(id=><TinyItem key={id} item={items.find(x=>x.id===id)}/>)}</div><b>{o.name}</b><small>{o.occasion}</small></div>)}</div>:<div className="empty-inline">Your saved outfits will appear here.</div>}<div className="section-title"><h2>Recently added</h2><button onClick={onOpenCloset}>View closet <ChevronRight size={15}/></button></div><div className="recent-row">{items.slice(0,4).map(item=><button className="recent-item" key={item.id} onClick={()=>onItem(item.id)}><div className="recent-photo">{item.image?<img src={item.image}/>:<span>♡</span>}</div><small>{item.name}</small></button>)}</div></section>}
function ItemCard({item,onClick,onFavorite,selected}){return <button className={`item-card ${selected?"chosen":""}`} onClick={onClick}><div className="item-photo">{item.image?<img src={item.image} alt={item.name}/>:<div className="photo-placeholder"><ShirtIcon size={30}/><span>{item.color||"Your item"}</span></div>}{onFavorite&&<span className="favorite" onClick={e=>{e.stopPropagation();onFavorite(item.id)}}><Heart size={17} fill={item.favorite?"currentColor":"none"}/></span>}{selected&&<span className="selected-check"><Check size={15}/></span>}</div><b>{item.name}</b><small>{item.color} · {item.type}</small></button>}
function TinyItem({item,onRemove}){if(!item)return null;return <div className="tiny-item"><div className="tiny-photo">{item.image?<img src={item.image}/>:<ShirtIcon size={19}/>}</div><span>{item.name}</span>{onRemove&&<button onClick={onRemove}><X size={13}/></button>}</div>}
function OutfitGrid({outfits,itemById,onDelete}){if(!outfits.length)return <Empty title="No saved outfits yet" text="Create your first outfit and it will appear here."/>;return <div className="outfit-grid">{outfits.map(o=><article className="outfit-card" key={o.id}><div className="outfit-card-grid">{o.items.slice(0,4).map(id=>{const x=itemById(id);return x?<div key={id}>{x.image?<img src={x.image}/>:<ShirtIcon/>}</div>:null})}</div><div className="outfit-card-info"><div><b>{o.name}</b><small>{o.occasion}</small></div><button className="icon-btn" onClick={()=>onDelete(o.id)} aria-label="Delete outfit"><Trash2 size={16}/></button></div></article>)}</div>}
function Empty({title,text,action,label}){return <div className="empty-state"><div className="empty-heart">♡</div><h3>{title}</h3><p>{text}</p>{action&&<button className="primary small" onClick={action}>{label}</button>}</div>}
function Modal({title,onClose,children,wide}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className={`modal ${wide?"wide":""}`}><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X/></button></div><div className="modal-body">{children}</div></div></div>}

function ItemModal({initial,onClose,onSave,onDelete}) {
  const [name,setName]=useState(initial?.name||"");
  const [category,setCategory]=useState(initial?.category||"Tops");
  const [type,setType]=useState(initial?.type||CATEGORIES[initial?.category||"Tops"][0]);
  const [color,setColor]=useState(initial?.color||"");
  const [brand,setBrand]=useState(initial?.brand||"");
  const [seasons,setSeasons]=useState(initial?.seasons||[]);
  const [image,setImage]=useState(initial?.image||"");
  const [originalPreview,setOriginalPreview]=useState("");
  const [processedPreview,setProcessedPreview]=useState("");
  const [processing,setProcessing]=useState(false);
  const [error,setError]=useState("");
  const input=useRef(null);

  const upload=async e=>{
    const file=e.target.files?.[0];
    if(!file)return;

    setError("");
    setOriginalPreview(URL.createObjectURL(file));
    setProcessedPreview("");
    setProcessing(true);

    try {
      const result=await removeBackground(file);
      const reader=new FileReader();

      reader.onload=()=>{
        setProcessedPreview(reader.result);
        setProcessing(false);
      };

      reader.onerror=()=>{
        setError("Could not load the processed image. Please try again.");
        setProcessing(false);
      };

      reader.readAsDataURL(result);
    } catch(err) {
      console.error("Background removal failed:",err);
      setError("Background removal failed. Please try another photo.");
      setProcessing(false);
    }

    e.target.value="";
  };

  const acceptImage=()=>{
    setImage(processedPreview);
    setOriginalPreview("");
    setProcessedPreview("");
    setError("");
  };

  const cancelPreview=()=>{
    if(originalPreview)URL.revokeObjectURL(originalPreview);
    setOriginalPreview("");
    setProcessedPreview("");
    setError("");
  };

  const toggle=s=>setSeasons(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s]);

  return <Modal title={initial?"Edit item":"Add to your closet"} onClose={onClose}>
    <div className="upload-area" onClick={()=>!processing&&input.current?.click()}>
      {image?<img src={image} alt="Clothing item"/>:
        <><Upload size={25}/><b>Upload a clothing photo</b><small>Choose a photo from your device</small></>}
      <input ref={input} type="file" accept="image/*" hidden onChange={upload}/>
    </div>

    {processing&&<p className="muted small-text">Removing background automatically... Please wait.</p>}

    {originalPreview&&<div className="field-label">
      <b>Image preview</b>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:10}}>
        <div>
          <small>Original</small>
          <img src={originalPreview} alt="Original photo" style={{width:"100%",height:150,objectFit:"contain",borderRadius:12,background:"#fff5f8"}}/>
        </div>
        <div>
          <small>Background removed</small>
          {processedPreview?
            <img src={processedPreview} alt="Processed clothing" style={{width:"100%",height:150,objectFit:"contain",borderRadius:12,background:"#fff5f8"}}/>:
            <div style={{height:150,display:"grid",placeItems:"center",background:"#fff5f8",borderRadius:12}}>Processing...</div>}
        </div>
      </div>
      {error&&<p className="small-text">{error}</p>}
      {processedPreview&&<div style={{display:"flex",gap:8,marginTop:12}}>
        <button type="button" className="primary full" onClick={acceptImage}>Accept</button>
        <button type="button" className="secondary full" onClick={cancelPreview}>Cancel</button>
      </div>}
      {error&&<button type="button" className="primary full" onClick={()=>{cancelPreview();input.current?.click()}}>Try another photo</button>}
    </div>}

    <label className="field-label">Item name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Blue straight jeans"/></label>
    <label className="field-label">Category<select value={category} onChange={e=>{setCategory(e.target.value);setType(CATEGORIES[e.target.value][0])}}>{Object.keys(CATEGORIES).map(c=><option key={c}>{c}</option>)}</select></label>
    <label className="field-label">Type<select value={type} onChange={e=>setType(e.target.value)}>{CATEGORIES[category].map(t=><option key={t}>{t}</option>)}</select></label>
    <label className="field-label">Color<input value={color} onChange={e=>setColor(e.target.value)} placeholder="e.g. Black"/></label>
    <label className="field-label">Brand (optional)<input value={brand} onChange={e=>setBrand(e.target.value)} placeholder="Brand"/></label>
    <div className="field-label">Seasons <div className="season-select">{SEASONS.map(s=><button type="button" className={seasons.includes(s)?"season active":"season"} onClick={()=>toggle(s)} key={s}>{s}</button>)}</div></div>

    <button className="primary full" disabled={!name.trim()||!seasons.length||processing||!!originalPreview} onClick={()=>onSave({name,category,type,color,brand,seasons,image,favorite:initial?.favorite||false})}>{initial?"Save changes":"Add to Closet"}</button>

    {initial&&<button className="danger full" onClick={()=>{onDelete(initial.id);onClose()}}><Trash2 size={15}/> Delete item</button>}
  </Modal>
}

createRoot(document.getElementById("root")).render(<App/>);
