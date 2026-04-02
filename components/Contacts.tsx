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
  orderBy
} from 'firebase/firestore';
import Image from 'next/image';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Mail, 
  Phone, 
  Building2,
  User,
  Image as ImageIcon,
  ExternalLink,
  Menu,
  MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  avatar?: string;
  imageUrl?: string;
  ownerId: string;
}

export function Contacts() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', email: '', phone: '', company: '', role: '', imageUrl: '' });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'contacts'), 
      where('ownerId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const contactsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Contact));
      setContacts(contactsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'contacts');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddContact = async () => {
    if (!newContact.name || !newContact.email || !auth.currentUser) return;

    const contactData = {
      ...newContact,
      avatar: newContact.imageUrl || undefined,
      ownerId: auth.currentUser.uid,
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'contacts'), contactData);
      setIsAddingContact(false);
      setNewContact({ name: '', email: '', phone: '', company: '', role: '', imageUrl: '' });
      showToast("Contact added successfully!", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'contacts');
    }
  };

  const handleDeleteContact = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contacts', id));
      showToast("Contact deleted", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `contacts/${id}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] h-screen overflow-hidden">
      {/* Header */}
      <header className="p-8 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('nav.contacts')} Directory</h2>
          <p className="text-gray-500 text-sm">Manage your customer relationships and contact details.</p>
        </div>
        <button 
          onClick={() => setIsAddingContact(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          Add Contact
        </button>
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
      </div>

      {/* Contacts Grid */}
      <div className="flex-1 overflow-y-auto p-8 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredContacts.map((contact) => (
            <div key={contact.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group relative">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden relative group/avatar">
                  {contact.avatar ? (
                    <Image 
                      src={contact.avatar} 
                      alt={contact.name} 
                      fill
                      className="object-cover transition-transform duration-500 group-hover/avatar:scale-110"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User className="w-10 h-10 text-gray-300" />
                  )}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                    <ExternalLink className="w-5 h-5 text-white" />
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">{contact.name}</h4>
                  <p className="text-sm text-blue-600 font-semibold">{contact.role}</p>
                  <p className="text-xs text-gray-500 flex items-center justify-center gap-1 mt-1">
                    <Building2 className="w-3 h-3" />
                    {contact.company}
                  </p>
                </div>

                <div className="w-full space-y-2 pt-4 border-t border-gray-50">
                  <div className="flex items-center gap-3 text-sm text-gray-600 hover:text-blue-600 transition-colors cursor-pointer group/item">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover/item:bg-blue-50 transition-colors">
                      <Mail className="w-4 h-4 text-gray-400 group-hover/item:text-blue-500" />
                    </div>
                    <span className="truncate">{contact.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600 hover:text-blue-600 transition-colors cursor-pointer group/item">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover/item:bg-blue-50 transition-colors">
                      <Phone className="w-4 h-4 text-gray-400 group-hover/item:text-blue-500" />
                    </div>
                    <span>{contact.phone}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => handleDeleteContact(contact.id)}
                className="absolute top-4 right-4 p-2 hover:bg-rose-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all text-gray-400 hover:text-rose-500"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Contact Modal */}
      {isAddingContact && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <div className="p-8 pb-0 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-900">Add New Contact</h3>
              <button 
                onClick={() => setIsAddingContact(false)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <Plus className="w-6 h-6 text-gray-400 rotate-45" />
              </button>
            </div>
            
            <div className="p-8 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Full Name</label>
                <input 
                  autoFocus
                  placeholder="e.g. John Doe"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  value={newContact.name}
                  onChange={e => setNewContact({...newContact, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email</label>
                  <input 
                    placeholder="john@example.com"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={newContact.email}
                    onChange={e => setNewContact({...newContact, email: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Phone</label>
                  <input 
                    placeholder="+1 234..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={newContact.phone}
                    onChange={e => setNewContact({...newContact, phone: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Company</label>
                  <input 
                    placeholder="Acme Corp"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={newContact.company}
                    onChange={e => setNewContact({...newContact, company: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Role</label>
                  <input 
                    placeholder="CEO"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={newContact.role}
                    onChange={e => setNewContact({...newContact, role: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Avatar Image URL (Direct link)</label>
                <div className="relative">
                  <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    placeholder="https://example.com/image.png"
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={newContact.imageUrl}
                    onChange={e => setNewContact({...newContact, imageUrl: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="p-8 pt-0 flex gap-4">
              <button 
                onClick={() => setIsAddingContact(false)}
                className="flex-1 py-4 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-2xl transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddContact}
                className="flex-1 py-4 text-sm font-bold bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
              >
                Save Contact
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
