export function About() {
  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-4">About LiveGrid</h1>

        <div className="prose prose-slate max-w-none">
          <p className="text-slate-600 text-lg leading-relaxed mb-6">
            LiveGrid is a distributed live scoreboard engine built with modern technologies to
            handle real-time score updates at scale.
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm">
                  ⚡
                </span>
                Real-time Updates
              </h3>
              <p className="text-slate-600 text-sm">
                Powered by WebSockets and Kafka for instant score propagation.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 text-sm">
                  📊
                </span>
                Scalable Architecture
              </h3>
              <p className="text-slate-600 text-sm">
                Built on NestJS with Redis caching and PostgreSQL persistence.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 text-sm">
                  🔄
                </span>
                Event Sourcing
              </h3>
              <p className="text-slate-600 text-sm">
                Every score event is tracked for complete auditability.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 text-sm">
                  🛡️
                </span>
                Fault Tolerant
              </h3>
              <p className="text-slate-600 text-sm">
                Dead letter queues ensure no events are ever lost.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-3">Tech Stack</h2>
            <div className="flex flex-wrap gap-2">
              {[
                'React',
                'TypeScript',
                'Vite',
                'Tailwind CSS',
                'NestJS',
                'WebSockets',
                'Kafka',
                'Redis',
                'PostgreSQL',
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 bg-slate-100 text-slate-600 text-sm font-medium rounded-full border border-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
