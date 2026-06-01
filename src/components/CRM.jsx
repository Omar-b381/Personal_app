import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Plus, 
  Trash2, 
  Users, 
  Phone, 
  Mail, 
  Linkedin, 
  Calendar, 
  MessageSquare,
  Star,
  Clock,
  Briefcase
} from 'lucide-react';

function CRM() {
  const { contacts, addContact, deleteContact, updateContact } = useLifeStore();
  const [showAddForm, setShowAddForm] = useState(false);

  // حقول إضافة جهة اتصال جديدة
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [relationshipType, setRelationshipType] = useState('lead');
  const [relationshipStrength, setRelationshipStrength] = useState(3);
  const [nextFollowup, setNextFollowup] = useState('');
  const [notes, setNotes] = useState('');
  const [tagsStr, setTagsStr] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const handleAddContact = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    addContact({
      name,
      title,
      company,
      email,
      phone,
      linkedin_url: linkedinUrl,
      relationship_type: relationshipType,
      relationship_strength: Number(relationshipStrength),
      next_followup: nextFollowup || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // الافتراضي بعد أسبوع
      notes,
      tags: tagsStr ? tagsStr.split(',').map(t => t.trim()) : [],
      last_interaction: todayStr
    });

    setName('');
    setTitle('');
    setCompany('');
    setEmail('');
    setPhone('');
    setLinkedinUrl('');
    setRelationshipType('lead');
    setRelationshipStrength(3);
    setNextFollowup('');
    setNotes('');
    setTagsStr('');
    setShowAddForm(false);
  };

  const getRelationshipTypeBadge = (type) => {
    switch (type) {
      case 'client': return 'bg-brandGreen/10 text-brandGreen border border-brandGreen/20';
      case 'partner': return 'bg-brandSky/10 text-brandSky border border-brandSky/20';
      case 'mentor': return 'bg-brandGold/10 text-brandGold border border-brandGold/20';
      case 'peer': return 'bg-gray-500/10 text-gray-300 border border-white/5';
      case 'lead': return 'bg-brandPurple/10 text-brandPurple border border-brandPurple/20';
      default: return 'bg-white/5 text-white';
    }
  };

  const getRelationshipTypeName = (type) => {
    switch (type) {
      case 'client': return 'عميل فعلي';
      case 'partner': return 'شريك أعمال';
      case 'mentor': return 'مرشد / مستشار';
      case 'peer': return 'زميل مهني';
      case 'lead': return 'عميل محتمل';
      default: return type;
    }
  };

  // تصفية جهات الاتصال التي تحتاج لمتابعة مستحقة اليوم أو سابقة
  const overdueFollowups = contacts.filter(c => c.next_followup && c.next_followup <= todayStr);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* الترويسة العليا */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white">إدارة العلاقات والشبكة المهنية (Network CRM)</h2>
          <p className="text-sm text-gray-400">حافظ على استمرارية النتورك، وتتبع صفقاتك وعملائك المحتملين بدقة.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary text-sm font-bold text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> إضافة جهة اتصال
        </button>
      </div>

      {/* نموذج إضافة جهة اتصال */}
      {showAddForm && (
        <form onSubmit={handleAddContact} className="glass-panel p-6 rounded-2xl space-y-4 max-w-3xl animate-fadeIn">
          <h3 className="text-lg font-bold font-cairo text-white">تفاصيل جهة الاتصال الجديدة</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">الاسم الكامل *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" placeholder="مثال: أحمد عبد الله..." />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">المسمى الوظيفي</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" placeholder="مثال: مدير تقني..." />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">الشركة / المؤسسة</label>
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" placeholder="مثال: جوجل..." />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">البريد الإلكتروني</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="name@company.com" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">رقم الهاتف</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="010..." />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">رابط LinkedIn</label>
              <input type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="https://linkedin.com/in/..." />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">نوع العلاقة</label>
              <select value={relationshipType} onChange={(e) => setRelationshipType(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs">
                <option value="lead">عميل محتمل (Lead)</option>
                <option value="client">عميل فعلي (Client)</option>
                <option value="partner">شريك أعمال (Partner)</option>
                <option value="mentor">مرشد / مستشار (Mentor)</option>
                <option value="peer">زميل / صديق مهني (Peer)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">قوة العلاقة (1 - 5)</label>
              <input type="number" min="1" max="5" value={relationshipStrength} onChange={(e) => setRelationshipStrength(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">تاريخ المتابعة القادم</label>
              <input type="date" value={nextFollowup} onChange={(e) => setNextFollowup(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-gray-400 mb-1">ملاحظات واهتمامات الشخص</label>
              <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-tajawal" placeholder="مثال: يفضل التواصل عبر لينكدإن، مهتم بخدمات الـ Automation..." />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-gray-400 mb-1">الوسوم (مفصولة بفاصلة)</label>
              <input type="text" value={tagsStr} onChange={(e) => setTagsStr(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" placeholder="مثال: فنتك، تقنية، مستشار" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-gray-400 px-4 py-2">إلغاء</button>
            <button type="submit" className="btn-accent px-6 py-2 rounded-xl text-white font-bold text-xs">حفظ الاتصال</button>
          </div>
        </form>
      )}

      {/* لوحة متابعات مستحقة + قائمة جهات الاتصال */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* قائمة المتابعات العاجلة والمستحقة اليوم */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 h-fit">
          <div className="flex items-center gap-2 text-brandGold">
            <Clock className="h-5 w-5 animate-pulse" />
            <h3 className="text-base font-bold font-cairo">متابعات تستحق الانتباه</h3>
          </div>
          <p className="text-xs text-gray-400">جهات اتصال حان وقت التواصل معها لتعزيز العلاقة المهنية.</p>

          <div className="space-y-3">
            {overdueFollowups.length > 0 ? (
              overdueFollowups.map(contact => (
                <div key={contact.id} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-white">{contact.name}</h4>
                      <p className="text-[10px] text-gray-400">{contact.title} - {contact.company}</p>
                    </div>
                    <span className="text-[9px] bg-brandGold/10 text-brandGold px-2 py-0.5 rounded font-mono font-bold">تواصل اليوم</span>
                  </div>
                  <div className="text-[10px] text-gray-400 line-clamp-2 italic">
                    "{contact.notes || 'لا توجد ملاحظات حالية'}"
                  </div>
                  <div className="flex gap-2">
                    {contact.email && (
                      <a href={`mailto:${contact.email}`} className="p-1.5 rounded bg-white/5 text-gray-400 hover:text-white"><Mail className="h-3.5 w-3.5" /></a>
                    )}
                    {contact.linkedin_url && (
                      <button 
                        onClick={() => window.electronAPI && window.electronAPI.openExternal(contact.linkedin_url)} 
                        className="p-1.5 rounded bg-white/5 text-gray-400 hover:text-white"
                      >
                        <Linkedin className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500 text-center py-8">لا توجد متابعات عاجلة اليوم. شبكة علاقاتك صحية!</p>
            )}
          </div>
        </div>

        {/* شبكة جهات الاتصال الرئيسية */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold font-cairo text-white">جهات الاتصال المخزنة ({contacts.length})</h3>
          
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
            {contacts.map(contact => (
              <div 
                key={contact.id} 
                className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col md:flex-row justify-between gap-4 hover:border-brandPurple/30"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-sm font-bold text-white">{contact.name}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${getRelationshipTypeBadge(contact.relationship_type)}`}>
                      {getRelationshipTypeName(contact.relationship_type)}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400">{contact.title} @ {contact.company}</p>

                  {/* معلومات التواصل */}
                  <div className="flex flex-wrap gap-4 text-[11px] text-gray-400 font-mono">
                    {contact.email && (
                      <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {contact.email}</span>
                    )}
                    {contact.phone && (
                      <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {contact.phone}</span>
                    )}
                    {contact.next_followup && (
                      <span className="flex items-center gap-1.5 text-accent"><Calendar className="h-3.5 w-3.5" /> المتابعة: {contact.next_followup}</span>
                    )}
                  </div>

                  {contact.notes && (
                    <div className="text-xs text-gray-400 border-r-2 border-white/10 pr-2 italic">
                      "{contact.notes}"
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1 mt-2">
                    {contact.tags?.map((tag, idx) => (
                      <span key={idx} className="text-[9px] bg-white/5 text-gray-400 px-2 py-0.5 rounded-md">{tag}</span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-row md:flex-col justify-between items-end gap-2">
                  {/* قوة العلاقة بالنجوم */}
                  <div className="flex text-brandGold gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star 
                        key={idx} 
                        className={`h-3.5 w-3.5 ${
                          idx < contact.relationship_strength ? 'fill-brandGold text-brandGold' : 'text-gray-600'
                        }`} 
                      />
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {contact.linkedin_url && (
                      <button 
                        onClick={() => window.electronAPI && window.electronAPI.openExternal(contact.linkedin_url)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-brandPurple/20 text-gray-300 hover:text-brandPurple transition-all"
                      >
                        <Linkedin className="h-4 w-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => deleteContact(contact.id)}
                      className="p-2 rounded-xl bg-brandRed/10 hover:bg-brandRed/20 text-brandRed transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {contacts.length === 0 && (
              <p className="text-center py-12 text-gray-500">لا توجد جهات اتصال مخزنة حالياً.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default CRM;
