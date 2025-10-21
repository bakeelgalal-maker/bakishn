import React, { useState, useEffect, useRef } from 'react';
import { getChatResponse, getImageDescription } from './services/geminiService';
import type { ChatMessage } from './types';
import Spinner from './components/Spinner';

const translations = {
  ar: {
    title: "بكيشن للدردشه",
    welcome: "مرحباً بك في بكيشن للدردشه",
    programmer: "المبرمج: بكيل الحجاجي",
    chatPlaceholder: "اسأل أي شيء...",
    send: "إرسال",
    contactIntro: "إذا كنت ترغب في إنشاء برنامجك أو موقعك الخاص، تواصل مع المبرمج بكيل الحجاجي.",
    copyright: "© حقوق النشر والتصميم محفوظة لـ بكيل الحجاجي",
    language: "English",
    imageDescriberTitle: "واصف الصور",
    uploadPrompt: "ارفع صورة واحصل على وصف لها.",
    uploadButton: "اختر صورة",
    describeButton: "وصف",
    describing: "جاري الوصف...",
    descriptionPlaceholder: "سيظهر وصف الصورة هنا...",
  },
  en: {
    title: "Bakeeshion Chat",
    welcome: "Welcome to Bakeeshion Chat",
    programmer: "Programmer: Bakeel Al-Hajjaji",
    chatPlaceholder: "Ask anything...",
    send: "Send",
    contactIntro: "If you want to create your own program or website, contact the programmer Bakeel Al-Hajjaji.",
    copyright: "© Copyright and design reserved for Bakeel Al-Hajjaji",
    language: "العربية",
    imageDescriberTitle: "Image Describer",
    uploadPrompt: "Upload an image to get a description.",
    uploadButton: "Choose Image",
    describeButton: "Describe",
    describing: "Describing...",
    descriptionPlaceholder: "The image description will appear here...",
  }
};

const App: React.FC = () => {
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [imageForDescription, setImageForDescription] = useState<{file: File, base64: string} | null>(null);
  const [description, setDescription] = useState<string>('');
  const [isDescribing, setIsDescribing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = translations[language];

  useEffect(() => {
    setMessages([{ role: 'model', text: translations[language].welcome }]);
  }, [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = t.title;
  }, [language, t.title]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const toggleLanguage = () => {
    const newLang = language === 'ar' ? 'en' : 'ar';
    setLanguage(newLang);
    setDescription('');
    setImageForDescription(null);
  };

  const handleSendMessage = async () => {
    if (userInput.trim() === '' || isLoading) return;
    
    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: userInput }];
    setMessages(newMessages);
    setUserInput('');
    setIsLoading(true);

    const history = messages.slice(1);
    const botResponse = await getChatResponse(history, userInput);

    setMessages([...newMessages, { role: 'model', text: botResponse }]);
    setIsLoading(false);
  };
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImageForDescription({ file, base64: reader.result as string });
            setDescription(''); // Clear previous description
        };
        reader.readAsDataURL(file);
    }
  };

  const handleDescribeImage = async () => {
    if (!imageForDescription || isDescribing) return;

    setIsDescribing(true);
    setDescription('');

    const mimeType = imageForDescription.file.type;
    const response = await getImageDescription(imageForDescription.base64, mimeType, language);

    setDescription(response);
    setIsDescribing(false);
  };


  return (
    <div className="flex flex-col min-h-screen bg-slate-900 font-[Cairo]">
      <header className="py-4 px-6 shadow-lg bg-slate-800/70 backdrop-blur-sm flex justify-between items-center sticky top-0 z-10 border-b border-slate-700">
        <h1 className="text-2xl font-bold text-white">{t.title}</h1>
        <button 
          onClick={toggleLanguage} 
          className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          {t.language}
        </button>
      </header>

      <main className="flex-grow flex flex-col p-4 md:p-6 lg:p-8">
        <div className="text-center mb-6">
            <h2 className="text-3xl md:text-4xl font-bold text-white">{t.welcome}</h2>
            <p className="text-lg text-slate-300 mt-1">{t.programmer}</p>
        </div>
        
        <div className="flex-grow flex flex-col lg:flex-row gap-6 w-full max-w-7xl mx-auto">
          {/* Chat window */}
          <div className="flex-grow w-full lg:w-3/5 bg-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-700 min-h-[70vh]">
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-xl px-4 py-2 text-white break-words shadow-md ${msg.role === 'user' ? 'bg-teal-600' : 'bg-slate-700'}`}>
                    {msg.text.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                    <div className="rounded-xl px-4 py-2 bg-slate-700">
                        <Spinner />
                    </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-slate-800/90 border-t border-slate-700">
              <div className="flex space-x-2 rtl:space-x-reverse">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={t.chatPlaceholder}
                  className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-white transition-colors"
                  dir={language === 'ar' ? 'rtl' : 'ltr'}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isLoading}
                  className="bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 disabled:bg-teal-400/50 disabled:cursor-not-allowed transition-colors"
                >
                  {t.send}
                </button>
              </div>
            </div>
          </div>
          
          {/* Image Describer window */}
          <div className="w-full lg:w-2/5 bg-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-700 min-h-[70vh]">
            <h3 className="p-4 text-xl font-bold border-b border-slate-700 text-center">{t.imageDescriberTitle}</h3>
            <div className="flex-1 p-4 overflow-y-auto space-y-4 flex flex-col items-center">
              {imageForDescription ? (
                  <img src={imageForDescription.base64} alt="Upload preview" className="max-h-48 w-auto object-contain rounded-lg border-2 border-slate-600" />
              ) : (
                  <div className="h-48 w-full bg-slate-700/50 rounded-lg flex items-center justify-center text-slate-500 border-2 border-dashed border-slate-600">
                      <i className="fas fa-image text-5xl"></i>
                  </div>
              )}
              <p className="text-slate-400 text-sm text-center h-5">{imageForDescription?.file.name || t.uploadPrompt}</p>
              <div className="flex gap-2 w-full">
                  <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                  />
                  <button onClick={() => fileInputRef.current?.click()} className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                      {t.uploadButton}
                  </button>
                  <button onClick={handleDescribeImage} disabled={!imageForDescription || isDescribing} className="flex-1 bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 disabled:bg-teal-400/50 disabled:cursor-not-allowed transition-colors">
                      {isDescribing ? <Spinner /> : t.describeButton}
                  </button>
              </div>
              <div className="w-full flex-grow bg-slate-900/50 rounded-lg p-3 min-h-[150px] text-slate-200 overflow-y-auto border border-slate-700">
                  {isDescribing && <div className="flex justify-center items-center h-full"><Spinner /></div>}
                  {description ? (
                      description.split('\n').map((line, i) => <p key={i} className="mb-2">{line}</p>)
                  ) : (
                      !isDescribing && <p className="text-slate-500 text-center mt-4">{t.descriptionPlaceholder}</p>
                  )}
              </div>
            </div>
          </div>
        </div>


        <div className="text-center mt-8 p-6 bg-slate-800 rounded-2xl max-w-3xl mx-auto border border-slate-700 shadow-xl">
            <p className="mb-4 text-lg text-slate-200">{t.contactIntro}</p>
            <div className="flex justify-center space-x-6 rtl:space-x-reverse">
                <a href="https://www.instagram.com/hqjo_" target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-pink-500 transition-colors text-4xl transform hover:scale-110">
                    <i className="fab fa-instagram"></i>
                </a>
                <a href="https://wa.me/967773302200" target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-green-500 transition-colors text-4xl transform hover:scale-110">
                    <i className="fab fa-whatsapp"></i>
                </a>
            </div>
        </div>
      </main>

      <footer className="text-center py-4 text-slate-400 text-sm bg-slate-900 border-t border-slate-800">
        <p>{t.copyright}</p>
      </footer>
    </div>
  );
};

export default App;
