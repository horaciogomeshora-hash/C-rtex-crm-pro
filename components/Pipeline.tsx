'use client';

import React, { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where,
  writeBatch
} from 'firebase/firestore';
import Image from 'next/image';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Calendar, 
  DollarSign,
  User,
  Image as ImageIcon,
  Menu,
  MoreVertical,
  X
} from 'lucide-react';
import { 
  DragDropContext, 
  Droppable, 
  Draggable, 
  DropResult 
} from '@hello-pangea/dnd';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';

interface Deal {
  id: string;
  title: string;
  company: string;
  email?: string;
  value: number;
  stage: string;
  salesperson: string;
  avatar?: string;
  imageUrl?: string;
  ownerId: string;
  customFields?: Record<string, any>;
}

interface Column {
  id: string;
  title: string;
  deals: Deal[];
}

const STAGES = [
  { id: 'leads', title: 'Leads' },
  { id: 'contacted', title: 'Contacted' },
  { id: 'proposal', title: 'Proposal Sent' },
  { id: 'negotiation', title: 'Negotiation' },
  { id: 'closed', title: 'Closed Won' },
];

export function Pipeline() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [columns, setColumns] = useState<Column[]>(STAGES.map(s => ({ ...s, deals: [] })));
  const [isAddingDeal, setIsAddingDeal] = useState<string | null>(null);
  const [newDeal, setNewDeal] = useState({ title: '', company: '', email: '', value: 0, imageUrl: '' });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'board' | 'list'>('board');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(collection(db, 'deals'), where('ownerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const deals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deal));
      
      const newColumns = STAGES.map(stage => ({
        ...stage,
        deals: deals.filter(deal => deal.stage === stage.id)
      }));
      
      setColumns(newColumns);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'deals');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredColumns = columns.map(column => ({
    ...column,
    deals: column.deals.filter(deal => {
      const searchLower = searchQuery.toLowerCase();
      
      // Basic fields
      const basicMatch = 
        deal.title.toLowerCase().includes(searchLower) ||
        deal.company.toLowerCase().includes(searchLower) ||
        (deal.email?.toLowerCase() || '').includes(searchLower) ||
        deal.salesperson.toLowerCase().includes(searchLower);
      
      if (basicMatch) return true;

      // Custom fields
      if (deal.customFields) {
        return Object.values(deal.customFields).some(val => 
          String(val).toLowerCase().includes(searchLower)
        );
      }

      return false;
    })
  }));

  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Update Firestore
    const dealRef = doc(db, 'deals', draggableId);
    try {
      await updateDoc(dealRef, {
        stage: destination.droppableId
      });
      showToast("Deal moved", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `deals/${draggableId}`);
    }
  };

  const handleAddDeal = async (columnId: string) => {
    if (!newDeal.title || !newDeal.company || !auth.currentUser) return;

    const dealData = {
      title: newDeal.title,
      company: newDeal.company,
      email: newDeal.email || undefined,
      value: newDeal.value,
      stage: columnId,
      salesperson: auth.currentUser.displayName || 'Me',
      avatar: auth.currentUser.photoURL || undefined,
      imageUrl: newDeal.imageUrl || undefined,
      ownerId: auth.currentUser.uid,
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'deals'), dealData);
      setIsAddingDeal(null);
      setNewDeal({ title: '', company: '', email: '', value: 0, imageUrl: '' });
      showToast("Deal added successfully!", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'deals');
    }
  };

  const handleDeleteDeal = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'deals', id));
      showToast("Deal deleted", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `deals/${id}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] h-screen overflow-hidden">
      {/* Header */}
      <header className="p-8 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('nav.pipeline')} Kanban</h2>
          <p className="text-gray-500 text-sm">Manage your deals and track progress across stages.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white border border-gray-200 rounded-xl p-1">
            <button 
              onClick={() => {
                setView('board');
                showToast("Board view active", "info");
              }}
              className={cn(
                "px-4 py-1.5 text-sm font-semibold rounded-lg transition-all",
                view === 'board' ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-900"
              )}
            >
              Board
            </button>
            <button 
              onClick={() => {
                setView('list');
                showToast("List view active", "info");
              }}
              className={cn(
                "px-4 py-1.5 text-sm font-semibold rounded-lg transition-all",
                view === 'list' ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-900"
              )}
            >
              List
            </button>
          </div>
          <div className="h-8 w-px bg-gray-200 mx-2" />
          <button 
            onClick={() => setIsAddingDeal(STAGES[0].id)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            <Plus className="w-4 h-4" />
            Add Deal
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="px-8 py-4 flex items-center gap-4 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
        <button 
          onClick={() => showToast("Menu options coming soon", "info")}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder={t('common.search')} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
        <button 
          onClick={() => showToast("More options coming soon", "info")}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
        <button 
          onClick={() => showToast("Filter options coming soon", "info")}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
        >
          <Filter className="w-4 h-4" />
          Filter
        </button>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Team Member:</span>
          <select className="bg-transparent text-sm font-bold text-gray-900 focus:outline-none cursor-pointer">
            <option>All</option>
            <option>Alex Chen</option>
            <option>John Doe</option>
          </select>
        </div>
      </div>

      {/* Kanban Board / List View */}
      <div className="flex-1 overflow-x-auto p-8 pt-6">
        {view === 'board' ? (
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-6 h-full min-w-max">
              {filteredColumns.map((column) => (
                <div key={column.id} className="w-80 flex flex-col gap-4">
                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900">{column.title}</h3>
                      <span className="bg-gray-200 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {column.deals.length}
                      </span>
                    </div>
                    <button className="p-1 hover:bg-gray-200 rounded-lg transition-colors">
                      <MoreHorizontal className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>

                  <button 
                    onClick={() => setIsAddingDeal(column.id)}
                    className="w-full py-2 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 text-sm font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    Add Deal
                  </button>

                  {isAddingDeal === column.id && (
                    <div className="bg-white p-4 rounded-xl shadow-lg border border-blue-100 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                      <input 
                        autoFocus
                        placeholder="Deal Title"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        value={newDeal.title}
                        onChange={e => setNewDeal({...newDeal, title: e.target.value})}
                      />
                      <input 
                        placeholder="Company"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        value={newDeal.company}
                        onChange={e => setNewDeal({...newDeal, company: e.target.value})}
                      />
                      <input 
                        placeholder="Contact Email"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        value={newDeal.email}
                        onChange={e => setNewDeal({...newDeal, email: e.target.value})}
                      />
                      <div className="flex gap-2">
                        <input 
                          type="number"
                          placeholder="Value ($)"
                          className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          value={newDeal.value || ''}
                          onChange={e => setNewDeal({...newDeal, value: Number(e.target.value)})}
                        />
                      </div>
                      <div className="relative">
                        <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                          placeholder="Image URL (Direct link)"
                          className="w-full pl-10 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          value={newDeal.imageUrl}
                          onChange={e => setNewDeal({...newDeal, imageUrl: e.target.value})}
                        />
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button 
                          onClick={() => setIsAddingDeal(null)}
                          className="flex-1 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => handleAddDeal(column.id)}
                          className="flex-1 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md shadow-blue-600/10"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={cn(
                          "flex-1 flex flex-col gap-3 min-h-[100px] rounded-2xl transition-colors",
                          snapshot.isDraggingOver ? "bg-blue-50/50" : ""
                        )}
                      >
                        {column.deals.map((deal, index) => (
                          <Draggable key={deal.id} draggableId={deal.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={cn(
                                  "bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group",
                                  snapshot.isDragging ? "shadow-xl border-blue-400 rotate-2" : ""
                                )}
                              >
                                {deal.imageUrl && (
                                  <div className="mb-3 rounded-xl overflow-hidden h-32 relative group/img">
                                    <Image 
                                      src={deal.imageUrl} 
                                      alt={deal.title} 
                                      fill
                                      className="object-cover transition-transform duration-500 group-hover/img:scale-110"
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-black/10 group-hover/img:bg-black/0 transition-colors" />
                                  </div>
                                )}
                                <h4 className="font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{deal.title}</h4>
                                <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
                                  <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                  {deal.company}
                                </p>
                                
                                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                                  <div className="flex items-center gap-1.5 text-blue-600 font-bold text-sm">
                                    <DollarSign className="w-3.5 h-3.5" />
                                    {deal.value.toLocaleString()}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button 
                                      onClick={() => handleDeleteDeal(deal.id)}
                                      className="p-1.5 hover:bg-rose-50 rounded-lg transition-colors text-gray-300 hover:text-rose-500 opacity-0 group-hover:opacity-100"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                    <div className="w-6 h-6 rounded-full bg-gray-100 border border-white flex items-center justify-center overflow-hidden relative">
                                      {deal.avatar ? (
                                        <Image 
                                          src={deal.avatar} 
                                          alt={deal.salesperson} 
                                          fill
                                          className="object-cover" 
                                          referrerPolicy="no-referrer"
                                        />
                                      ) : (
                                        <User className="w-3 h-3 text-gray-400" />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </div>
          </DragDropContext>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Deal Title</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Company</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Value</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Stage</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredColumns.flatMap(c => c.deals).map(deal => (
                  <tr key={deal.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {deal.imageUrl && (
                          <div className="w-8 h-8 rounded-lg overflow-hidden relative">
                            <Image src={deal.imageUrl} alt={deal.title} fill className="object-cover" referrerPolicy="no-referrer" />
                          </div>
                        )}
                        <span className="font-bold text-gray-900">{deal.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div>{deal.company}</div>
                      {deal.email && <div className="text-[10px] text-gray-400">{deal.email}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-blue-600">${deal.value.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        deal.stage === 'closed' ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600"
                      )}>
                        {deal.stage}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleDeleteDeal(deal.id)}
                        className="p-2 hover:bg-rose-50 rounded-xl text-gray-400 hover:text-rose-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
