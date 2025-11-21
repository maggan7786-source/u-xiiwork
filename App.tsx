import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Leaf, Wind, Coffee, Moon, Sun, Activity, Droplets, 
  Smartphone, Music, User, Heart, Battery, Thermometer, ArrowRight, Check
} from 'lucide-react';
import { UserData, AppStep, AIAnalysisResult } from './types';
import { analyzeWellness } from './services/geminiService';
import { Button, RangeSlider, SectionTitle, SelectCard } from './components/UI';

// --- Helper Components ---

// Custom Logo Component to ensure it displays without external assets
const Logo = () => (
  <svg width="120" height="45" viewBox="0 0 120 45" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-10 w-auto md:h-12">
    <text x="60" y="28" fontFamily='"Zen Maru Gothic", sans-serif' fontSize="32" fill="#2C3329" textAnchor="middle" fontWeight="bold">Üxii</text>
    <text x="60" y="42" fontFamily='"Zen Maru Gothic", sans-serif' fontSize="9" fill="#5F6F52" textAnchor="middle" letterSpacing="0.3em" fontWeight="500">STUDIO</text>
  </svg>
);

const StepHero = ({ onStart, onChangeName, name }: { onStart: () => void, onChangeName: (n: string) => void, name: string }) => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 relative overflow-hidden">
    {/* Background Decorations */}
    <div className="absolute top-10 left-10 w-64 h-64 bg-uxii-greenLight/20 rounded-full blur-3xl animate-float"></div>
    <div className="absolute bottom-10 right-10 w-80 h-80 bg-uxii-brown/10 rounded-full blur-3xl animate-breathe"></div>
    
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="z-10 max-w-2xl"
    >
      <div className="mb-6 flex justify-center text-uxii-green">
        <Leaf size={48} strokeWidth={1} />
      </div>
      <h1 className="text-4xl md:text-6xl font-serif text-uxii-dark mb-4 leading-tight">
        找出專屬你的<br/>
        <span className="text-uxii-green italic">日常平衡節奏</span>
      </h1>
      <p className="text-lg text-stone-600 mb-10 font-sans leading-relaxed">
        3 分鐘，了解你現在的身心狀態，<br/>
        Üxii悠息 為你推薦最適合的微養生儀式。
      </p>
      
      <div className="mb-8 space-y-2">
        <label className="text-sm text-uxii-green font-bold tracking-widest uppercase">你的暱稱</label>
        <input 
          type="text" 
          value={name}
          onChange={(e) => onChangeName(e.target.value)}
          placeholder="請輸入暱稱..."
          className="block w-full max-w-xs mx-auto text-center bg-transparent border-b-2 border-uxii-green/30 focus:border-uxii-green outline-none text-2xl py-2 text-uxii-dark placeholder-stone-400 transition-colors"
        />
      </div>

      <Button 
        onClick={onStart} 
        disabled={!name}
        className={`${!name ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        開始聆聽身體的聲音
      </Button>
    </motion.div>
  </div>
);

const StepBasicInfo = ({ data, update, onNext }: { data: UserData, update: (d: Partial<UserData>) => void, onNext: () => void }) => (
  <div className="max-w-xl mx-auto py-10 px-6">
    <SectionTitle subtitle={`Hi ${data.nickname}，先讓我們稍微認識一下你的日常。`}>基本資料</SectionTitle>
    
    <div className="space-y-8">
      <div className="space-y-3">
        <label className="block text-lg font-medium text-uxii-dark">平常的作息是？</label>
        <div className="grid grid-cols-3 gap-3">
          {['早睡型', '正常', '夜貓子'].map(opt => (
            <SelectCard 
              key={opt} 
              label={opt} 
              selected={data.schedule === opt} 
              onClick={() => update({ schedule: opt })} 
              icon={opt === '夜貓子' ? <Moon size={20}/> : <Sun size={20}/>}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-lg font-medium text-uxii-dark">工作型態</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {['久坐', '常走動', '體力工作', '輪班', '學生', '自由工作'].map(opt => (
            <SelectCard 
              key={opt} 
              label={opt} 
              selected={data.workType === opt} 
              onClick={() => update({ workType: opt })}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-lg font-medium text-uxii-dark">生活節奏感</label>
        <div className="bg-white/50 p-4 rounded-2xl">
           <div className="flex justify-between mb-2 text-sm text-stone-500">
             <span>慢活</span>
             <span>匆忙</span>
           </div>
           <div className="grid grid-cols-3 gap-2">
             {['偏慢', '一般', '快速'].map(opt => (
               <button
                 key={opt}
                 onClick={() => update({ lifePace: opt })}
                 className={`py-2 rounded-lg text-sm transition-colors ${data.lifePace === opt ? 'bg-uxii-green text-white' : 'bg-stone-200 text-stone-600'}`}
               >
                 {opt}
               </button>
             ))}
           </div>
        </div>
      </div>
      
      <div className="pt-6 text-center">
        <Button onClick={onNext} disabled={!data.workType || !data.schedule}>下一步</Button>
      </div>
    </div>
    <p className="text-center text-xs text-stone-400 mt-8">個資僅用於 AI 分析，不會外洩或另作他用</p>
  </div>
);

const StepBodyState = ({ data, update, onNext }: { data: UserData, update: (d: Partial<UserData>) => void, onNext: () => void }) => {
  return (
    <div className="max-w-2xl mx-auto py-10 px-6">
      <SectionTitle subtitle="身體很誠實，它會告訴我們哪裡失衡了。">身體狀態檢測</SectionTitle>

      <div className="space-y-12">
        {/* Section A */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <h3 className="text-xl font-serif text-uxii-green mb-4 flex items-center gap-2"><Activity size={20}/> 身體感受</h3>
          <RangeSlider 
            label="精力程度" 
            value={data.energyLevel} 
            onChange={(v) => update({ energyLevel: v })} 
            minLabel="精疲力竭" maxLabel="充滿活力"
            subtext="早上醒來的第一個感覺..."
          />
          <RangeSlider 
            label="肩頸緊繃度" 
            value={data.muscleTension} 
            onChange={(v) => update({ muscleTension: v })} 
            minLabel="鬆軟" maxLabel="石頭般硬"
          />
           <RangeSlider 
            label="體溫感" 
            value={data.tempFeel} 
            onChange={(v) => update({ tempFeel: v })} 
            minLabel="手腳冰冷" maxLabel="容易燥熱"
          />
        </motion.div>

        {/* Section B */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <h3 className="text-xl font-serif text-uxii-green mb-4 flex items-center gap-2"><Heart size={20}/> 情緒狀態</h3>
          <RangeSlider 
            label="近期壓力指數" 
            value={data.stressLevel} 
            onChange={(v) => update({ stressLevel: v })}
            subtext="別擔心，誠實面對就好"
          />
          <RangeSlider 
            label="情緒波動" 
            value={data.moodSwing} 
            onChange={(v) => update({ moodSwing: v })} 
            minLabel="平靜" maxLabel="起伏大"
          />
        </motion.div>

         {/* Section C: Sleep */}
         <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <h3 className="text-xl font-serif text-uxii-green mb-4 flex items-center gap-2"><Moon size={20}/> 睡眠品質</h3>
          
          <div className="mb-6">
            <p className="mb-2 font-medium text-uxii-dark">平均睡眠時間</p>
            <div className="flex flex-wrap gap-2">
              {['4小時內', '4-6小時', '6-8小時', '8小時以上'].map(t => (
                <button 
                  key={t}
                  onClick={() => update({ sleepDuration: t })}
                  className={`px-4 py-2 rounded-full text-sm border transition-colors ${data.sleepDuration === t ? 'bg-uxii-green text-white border-uxii-green' : 'border-uxii-mist text-stone-600 hover:bg-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="mb-2 font-medium text-uxii-dark">睡眠狀態（可複選）</p>
            <div className="grid grid-cols-2 gap-2">
              {['入睡困難', '容易醒', '多夢', '早醒', '睡得不錯'].map(s => {
                const active = data.sleepState.includes(s);
                return (
                  <button 
                    key={s}
                    onClick={() => {
                      const newSet = active ? data.sleepState.filter(i => i !== s) : [...data.sleepState, s];
                      update({ sleepState: newSet });
                    }}
                    className={`p-3 rounded-xl text-left flex items-center justify-between border transition-all ${active ? 'bg-uxii-green/10 border-uxii-green text-uxii-green font-bold' : 'bg-white/50 border-uxii-mist text-stone-500'}`}
                  >
                    {s}
                    {active && <Check size={16} />}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
        
        <div className="pt-4 text-center">
          <Button onClick={onNext}>下一步</Button>
        </div>
      </div>
    </div>
  );
}

const StepHabits = ({ data, update, onNext }: { data: UserData, update: (d: Partial<UserData>) => void, onNext: () => void }) => (
  <div className="max-w-xl mx-auto py-10 px-6">
    <SectionTitle subtitle="一點點小習慣，累積成現在的妳。">生活習慣評估</SectionTitle>
    
    <div className="space-y-8">
      <div>
        <h4 className="font-serif text-lg text-uxii-dark mb-3 flex items-center gap-2"><Coffee size={18}/> 咖啡因依賴</h4>
        <div className="grid grid-cols-3 gap-3">
          {['幾乎每天', '偶爾喝', '不喝'].map(opt => (
            <SelectCard key={opt} label={opt} selected={data.caffeine === opt} onClick={() => update({ caffeine: opt })} />
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-serif text-lg text-uxii-dark mb-3 flex items-center gap-2"><Droplets size={18}/> 水份攝取</h4>
        <div className="grid grid-cols-3 gap-3">
          {['不足', '一般', '足夠'].map(opt => (
            <SelectCard key={opt} label={opt} selected={data.waterIntake === opt} onClick={() => update({ waterIntake: opt })} />
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-serif text-lg text-uxii-dark mb-3 flex items-center gap-2"><Leaf size={18}/> 放鬆方式（可複選）</h4>
        <div className="flex flex-wrap gap-2">
          {['香氛', '喝茶', '音樂', '伸展', '冥想', '聊天', '滑手機'].map(opt => {
             const isSelected = data.relaxMethod.includes(opt);
             return (
               <button 
                 key={opt}
                 onClick={() => {
                   const newMethods = isSelected 
                     ? data.relaxMethod.filter(m => m !== opt)
                     : [...data.relaxMethod, opt];
                   update({ relaxMethod: newMethods });
                 }}
                 className={`px-4 py-2 rounded-full text-sm border transition-colors ${isSelected ? 'bg-uxii-brown text-white border-uxii-brown' : 'border-uxii-mist text-stone-600 hover:bg-white'}`}
               >
                 {opt}
               </button>
             );
          })}
        </div>
      </div>

      <div className="pt-6 text-center">
        <Button onClick={onNext}>下一步</Button>
      </div>
    </div>
  </div>
);

const StepPreferences = ({ data, update, onSubmit }: { data: UserData, update: (d: Partial<UserData>) => void, onSubmit: () => void }) => (
  <div className="max-w-xl mx-auto py-10 px-6">
    <SectionTitle subtitle="最後一步，讓我們為你客製化。">儀式偏好</SectionTitle>
    
    <div className="space-y-8">
      <div>
        <h4 className="font-serif text-lg text-uxii-dark mb-3">希望能達成什麼？</h4>
        <div className="grid grid-cols-2 gap-3">
          {['降低焦慮', '幫助睡眠', '提升專注', '調理虛寒/虛火'].map(opt => (
            <SelectCard key={opt} label={opt} selected={data.ritualGoal === opt} onClick={() => update({ ritualGoal: opt })} />
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-serif text-lg text-uxii-dark mb-3">理想的微儀式時間（可複選）</h4>
        <div className="flex flex-wrap gap-2 bg-white/40 p-2 rounded-2xl">
          {['3 min', '5 min', '7 min', '9 min'].map(opt => {
             const isSelected = data.ritualTime.includes(opt);
             return (
               <button 
                 key={opt}
                 onClick={() => {
                   const newTimes = isSelected 
                     ? data.ritualTime.filter(t => t !== opt)
                     : [...data.ritualTime, opt];
                   update({ ritualTime: newTimes });
                 }}
                 className={`flex-1 py-3 px-2 rounded-xl font-medium transition-all min-w-[80px] ${isSelected ? 'bg-uxii-green text-white shadow-md' : 'text-stone-500 hover:bg-white/80'}`}
               >
                 {opt}
               </button>
             );
          })}
        </div>
      </div>
      
      <div className="pt-6 text-center">
        <Button onClick={onSubmit} className="w-full md:w-auto">
          生成我的專屬儀式
          <ArrowRight className="inline ml-2" size={18}/>
        </Button>
      </div>
    </div>
  </div>
);

const Analyzing = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      className="mb-8 text-uxii-greenLight"
    >
      <Wind size={64} />
    </motion.div>
    <h2 className="text-2xl font-serif text-uxii-dark mb-2">正在調配你的專屬配方...</h2>
    <p className="text-stone-500 animate-pulse">AI 正在分析你的五感與作息數據</p>
  </div>
);

const StepResults = ({ result, userName }: { result: AIAnalysisResult, userName: string }) => (
  <div className="max-w-3xl mx-auto py-12 px-6">
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl shadow-xl overflow-hidden border border-uxii-mist"
    >
      <div className="bg-uxii-green p-8 text-white text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <p className="text-uxii-greenLight uppercase tracking-widest text-sm mb-2">Analysis Report</p>
        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4">{userName} 的身心狀態：{result.type}</h1>
        <p className="text-white/90 italic text-lg">{result.summary}</p>
      </div>

      <div className="p-8 md:p-12 space-y-10">
        {/* Insights */}
        <section>
          <h3 className="text-xl font-bold text-uxii-dark mb-6 flex items-center gap-2">
            <Activity className="text-uxii-brown"/> 你的身心洞察
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {result.insights.map((insight, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-stone-50 p-5 rounded-2xl border border-stone-100"
              >
                <h4 className="font-serif font-bold text-uxii-green mb-2">{insight.title}</h4>
                <p className="text-stone-600 text-sm leading-relaxed">{insight.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Rituals */}
        <section>
          <h3 className="text-xl font-bold text-uxii-dark mb-6 flex items-center gap-2">
            <Leaf className="text-uxii-brown"/> 推薦微養生儀式
          </h3>
          <div className="space-y-4">
            {result.rituals.map((ritual, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex flex-col md:flex-row gap-4 bg-uxii-green/5 p-6 rounded-2xl border border-uxii-green/20 hover:bg-uxii-green/10 transition-colors"
              >
                <div className="flex-shrink-0 flex flex-col items-center justify-center w-full md:w-24 text-center">
                  <span className="block text-2xl font-bold text-uxii-brown">{ritual.duration}</span>
                  <span className="text-xs text-uxii-dark opacity-60">Duration</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-uxii-dark mb-1">{ritual.name}</h4>
                  <p className="text-stone-600 text-sm mb-3">{ritual.description}</p>
                  <div className="bg-white/60 p-3 rounded-lg text-sm text-uxii-dark italic">
                    <span className="font-bold text-uxii-green mr-2">How:</span>
                    {ritual.instruction}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <div className="text-center space-y-4 pt-6">
          <Button className="w-full md:w-auto">加入會員：保存儀式紀錄</Button>
          <p className="text-xs text-stone-400">Üxii悠息｜身心平衡調理所</p>
        </div>
      </div>
    </motion.div>
  </div>
);

// --- Main App Component ---

export default function App() {
  const [step, setStep] = useState<AppStep>(AppStep.HERO);
  const [userData, setUserData] = useState<UserData>({
    nickname: '',
    energyLevel: 5,
    muscleTension: 5,
    stomachBurden: 5,
    tempFeel: 5,
    headPressure: 5,
    stressLevel: 5,
    anxietyLevel: 5,
    moodSwing: 5,
    dailyTension: 5,
    lifeSatisfaction: 5,
    sleepState: [],
    wakeUpSpirit: 5,
    constitutionSymptoms: [],
    caffeine: '',
    waterIntake: '',
    exercise: '',
    relaxMethod: [], // Initialized as empty array
    rituals: [],
    ritualGoal: '',
    ritualTime: [] // Initialized as empty array
  });

  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);

  const updateData = (newData: Partial<UserData>) => {
    setUserData(prev => ({ ...prev, ...newData }));
  };

  const handleAnalysis = async () => {
    setStep(AppStep.ANALYZING);
    const result = await analyzeWellness(userData);
    setAnalysisResult(result);
    setStep(AppStep.RESULTS);
  };

  // Scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  return (
    <div className="font-sans min-h-screen bg-uxii-cream text-uxii-dark selection:bg-uxii-greenLight selection:text-white">
      
      {/* Sticky Header */}
      {step > AppStep.HERO && step < AppStep.RESULTS && (
        <div className="fixed top-0 left-0 w-full z-50 bg-uxii-cream/80 backdrop-blur-md border-b border-uxii-mist py-3 px-6 flex items-center justify-center relative">
          {/* Centered Logo using SVG Component */}
          <Logo />
          
          {/* Progress Bar - Positioned Absolute Right to keep logo centered */}
          <div className="absolute right-6 h-1 w-24 md:w-32 bg-stone-200 rounded-full overflow-hidden hidden md:block">
             <div 
              className="h-full bg-uxii-green transition-all duration-500" 
              style={{ width: `${(step / 5) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      <main className={`${step > AppStep.HERO ? 'pt-20' : ''}`}>
        <AnimatePresence mode="wait">
          {step === AppStep.HERO && (
            <motion.div key="hero" exit={{ opacity: 0 }}>
              <StepHero 
                name={userData.nickname} 
                onChangeName={(n) => updateData({ nickname: n })}
                onStart={() => setStep(AppStep.BASIC_INFO)} 
              />
            </motion.div>
          )}

          {step === AppStep.BASIC_INFO && (
            <motion.div key="basic" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepBasicInfo data={userData} update={updateData} onNext={() => setStep(AppStep.BODY_STATE)} />
            </motion.div>
          )}

          {step === AppStep.BODY_STATE && (
            <motion.div key="body" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              {/* Fix: onNext should go to HABITS, not stay on BODY_STATE */}
              <StepBodyState data={userData} update={updateData} onNext={() => setStep(AppStep.HABITS)} />
            </motion.div>
          )}

          {step === AppStep.HABITS && (
            <motion.div key="habits" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepHabits data={userData} update={updateData} onNext={() => setStep(AppStep.PREFERENCES)} />
            </motion.div>
          )}

          {step === AppStep.PREFERENCES && (
            <motion.div key="pref" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepPreferences data={userData} update={updateData} onSubmit={handleAnalysis} />
            </motion.div>
          )}

          {step === AppStep.ANALYZING && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Analyzing />
            </motion.div>
          )}

          {step === AppStep.RESULTS && analysisResult && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <StepResults result={analysisResult} userName={userData.nickname} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}