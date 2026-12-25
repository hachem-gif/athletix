import React, { useMemo, useState } from 'react';
import {
  Award,
  Flame,
  Heart,
  MessageSquare,
  Plus,
  Send,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AthletixState, CommunityPost } from '../../types';
import { Translations } from '../../i18n/translations';
import { getDateOffsetISO, getLevelFromXP, formatShortDate } from '../../utils/calculations';

interface CommunityViewProps {
  state: AthletixState;
  t: Translations;
  onToggleFollow: (id: string) => void;
  onSharePost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'likedByMe' | 'comments'>) => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onToggleJoinGroup: (groupId: string) => void;
  onCreateGroup: (name: string, city: string, description: string, weeklyGoalKm: number) => void;
  onToggleJoinChallenge: (challengeId: string) => void;
}

type CommunityTab = 'feed' | 'challenges' | 'groups' | 'leaderboard';

export const CommunityView: React.FC<CommunityViewProps> = ({
  state,
  t,
  onToggleFollow,
  onSharePost,
  onToggleLike,
  onAddComment,
  onToggleJoinGroup,
  onCreateGroup,
  onToggleJoinChallenge,
}) => {
  const lang = state.language;
  const [tab, setTab] = useState<CommunityTab>('feed');
  const [postText, setPostText] = useState('');
  const [postType, setPostType] = useState<'run' | 'workout' | 'achievement'>('workout');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCity, setNewGroupCity] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupGoal, setNewGroupGoal] = useState(25);

  // Real user metrics for live challenges & leaderboard
  const userStats = useMemo(() => {
    const wkCutoff = getDateOffsetISO(-6);
    const moCutoff = getDateOffsetISO(-29);
    const weeklyKm = Number(
      state.runs
        .filter((r) => r.date >= wkCutoff)
        .reduce((sum, r) => sum + r.distanceKm, 0)
        .toFixed(1)
    );
    const monthlyKm = Number(
      state.runs
        .filter((r) => r.date >= moCutoff)
        .reduce((sum, r) => sum + r.distanceKm, 0)
        .toFixed(1)
    );
    const weeklyWorkouts = state.completedWorkouts.filter((w) => w.date >= wkCutoff).length;
    const monthlyWorkouts = state.completedWorkouts.filter((w) => w.date >= moCutoff).length;
    return {
      weeklyKm,
      monthlyKm,
      weeklyWorkouts,
      monthlyWorkouts,
      level: getLevelFromXP(state.gamification.xp).level,
    };
  }, [state.runs, state.completedWorkouts, state.gamification.xp]);

  const leaderboard = useMemo(() => {
    const me = {
      id: state.profile.id,
      name: state.profile.name,
      handle: '@you',
      avatarColor: state.profile.avatarColor || '#A3FF12',
      city: '',
      level: userStats.level,
      xp: state.gamification.xp,
      weeklyKm: userStats.weeklyKm,
      isMe: true,
    };
    const others = state.athletes.map((a) => ({ ...a, isMe: false }));
    return [me, ...others].sort((a, b) => b.xp - a.xp);
  }, [state.athletes, state.profile, state.gamification.xp, userStats]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const text = postText.trim();
    if (!text) return;
    onSharePost({
      authorId: state.profile.id,
      authorName: state.profile.name,
      authorColor: state.profile.avatarColor || '#A3FF12',
      type: postType,
      title:
        postType === 'run'
          ? lang === 'ar'
            ? 'جلسة جري جديدة'
            : lang === 'fr'
            ? 'Nouvelle sortie'
            : 'New Running Session'
          : postType === 'achievement'
          ? lang === 'ar'
            ? 'إنجاز جديد'
            : lang === 'fr'
            ? 'Nouveau succès'
            : 'New Milestone'
          : lang === 'ar'
          ? 'تمرين مكتمل'
          : lang === 'fr'
          ? 'Séance terminée'
          : 'Completed Workout',
      summary: text.slice(0, 400),
      metrics: `${userStats.weeklyKm} km ${t.common.weekly} · LVL ${userStats.level}`,
    });
    setPostText('');
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    onCreateGroup(newGroupName, newGroupCity, newGroupDesc, newGroupGoal);
    setNewGroupName('');
    setNewGroupCity('');
    setNewGroupDesc('');
    setShowGroupModal(false);
  };

  return (
    <div className="space-y-6 animate-view-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-athletic text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.community.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#8E98A4] mt-1">{t.community.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10 rounded-xl p-1 shrink-0">
          {(
            [
              { id: 'feed', label: t.community.tabFeed },
              { id: 'challenges', label: t.community.tabChallenges },
              { id: 'groups', label: t.community.tabGroups },
              { id: 'leaderboard', label: t.community.tabLeaderboard },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#A3FF12] text-[#07080A]'
                  : 'text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* FEED */}
      {tab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            {/* Share Composer */}
            <form onSubmit={handlePublish} className="theme-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                {(['workout', 'run', 'achievement'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPostType(pt)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                      postType === pt
                        ? 'bg-[#A3FF12]/20 text-[#3F6B00] dark:text-[#A3FF12]'
                        : 'text-slate-500 dark:text-[#8E98A4] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {pt === 'run' ? t.nav.run : pt === 'achievement' ? t.run.achievements10k : t.nav.gym}
                  </button>
                ))}
              </div>
              <textarea
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                rows={2}
                maxLength={400}
                placeholder={t.community.sharePlaceholder}
                className="w-full rounded-xl bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#8E98A4] outline-none focus:border-[#A3FF12] resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!postText.trim()}
                  className="min-h-[38px] px-4 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.community.sharePost}</span>
                </button>
              </div>
            </form>

            {/* Posts */}
            {state.posts.map((post) => (
              <article key={post.id} className="theme-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm text-[#07080A] shrink-0"
                      style={{ backgroundColor: post.authorColor || '#A3FF12' }}
                    >
                      {post.authorName.slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {post.authorName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-[#8E98A4]">
                        {formatShortDate(post.createdAt, lang)} · {post.type.toUpperCase()}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{post.title}</h3>
                  <p className="text-sm text-slate-700 dark:text-white/85 mt-1 leading-relaxed">{post.summary}</p>
                  {post.metrics && (
                    <div className="mt-2 text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12] tabular-nums">
                      {post.metrics}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 pt-2 border-t border-black/8 dark:border-white/8">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      post.likedByMe
                        ? 'text-rose-500'
                        : 'text-slate-600 dark:text-[#8E98A4] hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-current' : ''}`} />
                    <span className="tabular-nums">{post.likes}</span>
                  </button>
                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#8E98A4]">
                    <MessageSquare className="w-4 h-4" />
                    <span className="tabular-nums">{post.comments.length}</span>
                  </div>
                </div>

                {post.comments.length > 0 && (
                  <div className="space-y-2 pt-2">
                    {post.comments.map((cm) => (
                      <div key={cm.id} className="rounded-xl bg-slate-100 dark:bg-[#161A1F] px-3 py-2 text-xs">
                        <span className="font-bold text-slate-900 dark:text-white me-2">{cm.authorName}</span>
                        <span className="text-slate-700 dark:text-white/80">{cm.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = (commentInputs[post.id] || '').trim();
                    if (!text) return;
                    onAddComment(post.id, text);
                    setCommentInputs((prev) => ({ ...prev, [post.id]: '' }));
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                    placeholder={t.community.commentPlaceholder}
                    className="flex-1 min-h-[36px] rounded-lg bg-slate-100 dark:bg-[#161A1F] border border-black/8 dark:border-white/8 px-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#A3FF12]"
                  />
                  <button
                    type="submit"
                    className="min-h-[36px] px-3 rounded-lg bg-slate-900 dark:bg-white/10 text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </article>
            ))}
          </div>

          {/* Athletes Sidebar */}
          <aside className="theme-card rounded-2xl p-5 h-fit space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />
              <span>{t.community.athletes}</span>
            </h2>
            <div className="divide-y divide-black/8 dark:divide-white/8">
              {state.athletes.map((ath) => (
                <div key={ath.id} className="py-3 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs text-[#07080A] shrink-0"
                      style={{ backgroundColor: ath.avatarColor }}
                    >
                      {ath.name.slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{ath.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-[#8E98A4] tabular-nums">
                        {ath.city} · {ath.weeklyKm} km
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(ath.id)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap ${
                      ath.isFollowing
                        ? 'bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white'
                        : 'bg-[#A3FF12] text-[#07080A]'
                    }`}
                  >
                    {ath.isFollowing ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                    <span>{ath.isFollowing ? t.community.following : t.community.follow}</span>
                  </button>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* CHALLENGES */}
      {tab === 'challenges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.challenges.map((ch) => {
            const current =
              ch.metric === 'km'
                ? ch.period === 'weekly'
                  ? userStats.weeklyKm
                  : userStats.monthlyKm
                : ch.metric === 'workouts'
                ? ch.period === 'weekly'
                  ? userStats.weeklyWorkouts
                  : userStats.monthlyWorkouts
                : ch.metric === 'xp'
                ? state.gamification.xp
                : 0;
            const pct = Math.min(100, Math.round((current / Math.max(1, ch.target)) * 100));

            return (
              <div key={ch.id} className="theme-card rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold text-[#4D7C0F] dark:text-[#A3FF12] uppercase tracking-wider">
                      {ch.period === 'weekly' ? t.common.weekly : t.common.monthly} · +{ch.xpReward} XP
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{ch.title[lang]}</h3>
                    <p className="text-xs text-slate-600 dark:text-[#8E98A4] mt-1">{ch.description[lang]}</p>
                  </div>
                  <Award className="w-6 h-6 text-[#4D7C0F] dark:text-[#A3FF12] shrink-0" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold tabular-nums text-slate-700 dark:text-white/90">
                    <span>
                      {current} / {ch.target} {ch.metric === 'km' ? 'km' : ch.metric === 'xp' ? 'XP' : ''}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full bg-[#A3FF12] transition-all duration-300" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleJoinChallenge(ch.id)}
                  className={`w-full min-h-[40px] rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    ch.joined
                      ? 'bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white'
                      : 'bg-[#A3FF12] text-[#07080A]'
                  }`}
                >
                  {ch.joined ? t.community.joined : t.community.join}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* GROUPS */}
      {tab === 'groups' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowGroupModal(true)}
              className="min-h-[42px] px-4 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.community.createGroup}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.groups.map((grp) => (
              <div key={grp.id} className="theme-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#4D7C0F] dark:text-[#A3FF12]">
                      {grp.city}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                      {grp.memberCount} {t.community.athletes}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{grp.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-[#8E98A4] leading-relaxed">{grp.description}</p>
                  <div className="text-xs font-semibold text-slate-800 dark:text-white/90 tabular-nums pt-1">
                    {t.community.weeklyGoal}: {grp.weeklyGoalKm} km
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleJoinGroup(grp.id)}
                  className={`w-full min-h-[40px] rounded-xl text-xs font-bold cursor-pointer ${
                    grp.joined
                      ? 'bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white'
                      : 'bg-[#A3FF12] text-[#07080A]'
                  }`}
                >
                  {grp.joined ? t.community.joined : t.community.join}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LEADERBOARD */}
      {tab === 'leaderboard' && (
        <div className="theme-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-black/8 dark:border-white/8 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#4D7C0F] dark:text-[#A3FF12]" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.community.tabLeaderboard}</h2>
          </div>
          <div className="divide-y divide-black/8 dark:divide-white/8">
            {leaderboard.map((row, idx) => (
              <div
                key={row.id}
                className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                  row.isMe ? 'bg-[#A3FF12]/10' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-sm font-black tabular-nums text-slate-500 dark:text-[#8E98A4]">
                    #{idx + 1}
                  </span>
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs text-[#07080A] shrink-0"
                    style={{ backgroundColor: row.avatarColor }}
                  >
                    {row.name.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {row.name} {row.isMe ? `(${t.common.today === 'Today' ? 'You' : t.common.today === 'اليوم' ? 'أنت' : 'Vous'})` : ''}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#8E98A4] tabular-nums">
                      LVL {row.level} · {row.weeklyKm} km / {t.common.week}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-sm font-black text-[#4D7C0F] dark:text-[#A3FF12] tabular-nums shrink-0">
                  <Flame className="w-4 h-4" />
                  <span>{row.xp.toLocaleString()} XP</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Group Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateGroup}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/10 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.community.createGroup}</h3>
              <button type="button" onClick={() => setShowGroupModal(false)} className="p-1.5 cursor-pointer">
                <X className="w-4 h-4 text-slate-500 dark:text-[#8E98A4]" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder={t.community.groupName}
              className="w-full min-h-[42px] rounded-xl bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-3.5 text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={newGroupCity}
              onChange={(e) => setNewGroupCity(e.target.value)}
              placeholder={t.community.city}
              className="w-full min-h-[42px] rounded-xl bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-3.5 text-sm text-slate-900 dark:text-white"
            />
            <textarea
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              rows={2}
              placeholder={t.gym.customDesc}
              className="w-full rounded-xl bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-semibold text-slate-600 dark:text-[#8E98A4]">
                {t.community.weeklyGoal}
              </label>
              <input
                type="number"
                min={5}
                max={200}
                value={newGroupGoal}
                onChange={(e) => setNewGroupGoal(Number(e.target.value))}
                className="w-24 min-h-[38px] rounded-lg bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-3 text-sm text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer"
            >
              {t.community.createGroup}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
