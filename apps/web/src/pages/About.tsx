export function About() {
  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 px-8 py-12">
          <h1
            className="text-4xl font-bold text-white mb-3"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            About LiveGrid
          </h1>
          <p className="text-blue-100 text-lg max-w-2xl">
            A production-grade, distributed real-time leaderboard engine that solves the thundering
            herd problem at scale.
          </p>
        </div>

        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-5 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
              <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/25">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">Real-time Updates</h3>
              <p className="text-slate-600">
                Powered by WebSockets and Kafka for instant score propagation to all connected
                clients.
              </p>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-6 border border-emerald-100">
              <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/25">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">Scalable Architecture</h3>
              <p className="text-slate-600">
                Built on NestJS with Redis caching and PostgreSQL persistence for maximum
                performance.
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50 rounded-2xl p-6 border border-purple-100">
              <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/25">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">Event Sourcing</h3>
              <p className="text-slate-600">
                Every score event is tracked in Kafka for complete auditability and replayability.
              </p>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
              <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center mb-4 shadow-lg shadow-amber-500/25">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">Fault Tolerant</h3>
              <p className="text-slate-600">
                Dead letter queues ensure no events are ever lost, even during failures.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-8">
            <h2 className="text-xl font-bold text-slate-800 mb-5">Tech Stack</h2>
            <div className="flex flex-wrap gap-3">
              {[
                { name: 'React', color: 'bg-blue-100 text-blue-700 border-blue-200' },
                { name: 'TypeScript', color: 'bg-blue-100 text-blue-700 border-blue-200' },
                { name: 'Vite', color: 'bg-purple-100 text-purple-700 border-purple-200' },
                { name: 'Tailwind CSS', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
                { name: 'NestJS', color: 'bg-red-100 text-red-700 border-red-200' },
                { name: 'WebSockets', color: 'bg-green-100 text-green-700 border-green-200' },
                { name: 'Kafka', color: 'bg-slate-100 text-slate-700 border-slate-200' },
                { name: 'Redis', color: 'bg-red-100 text-red-700 border-red-200' },
                { name: 'PostgreSQL', color: 'bg-blue-100 text-blue-700 border-blue-200' },
                { name: 'Kubernetes', color: 'bg-blue-100 text-blue-700 border-blue-200' },
                { name: 'Prometheus', color: 'bg-orange-100 text-orange-700 border-orange-200' },
                { name: 'Grafana', color: 'bg-orange-100 text-orange-700 border-orange-200' },
              ].map((tech) => (
                <span
                  key={tech.name}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl border ${tech.color}`}
                >
                  {tech.name}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
            <h3 className="font-bold text-xl mb-3">Performance Targets</h3>
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">10,000+</div>
                <div className="text-blue-100 text-sm">Concurrent Connections</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">&lt; 50ms</div>
                <div className="text-blue-100 text-sm">p99 Latency</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">0ms</div>
                <div className="text-blue-100 text-sm">DB on Live Reads</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
