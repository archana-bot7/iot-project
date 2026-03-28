import { Database, Globe, Shield, Server } from "lucide-react";

const Settings = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">System configuration and preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[
          {
            title: "Database",
            description: "Firebase Realtime Database connection settings",
            icon: Database,
            items: [
              { label: "Host", value: "firestore.googleapis.com" },
              { label: "Project ID", value: "iot-attendance-b31d6" },
              { label: "Status", value: "Connected", isStatus: true },
            ],
          },
          {
            title: "API Server",
            description: "Backend server configuration",
            icon: Server,
            items: [
              { label: "Port", value: "3000" },
              { label: "Environment", value: "Development" },
              { label: "CORS", value: "Enabled" },
            ],
          },
          {
            title: "Authentication",
            description: "Firebase Auth settings",
            icon: Shield,
            items: [
              { label: "Provider", value: "Firebase Auth" },
              { label: "Methods", value: "Email, Google OAuth" },
              { label: "JWT Expiry", value: "1 hour" },
            ],
          },
          {
            title: "WebSocket",
            description: "Real-time connection settings",
            icon: Globe,
            items: [
              { label: "Protocol", value: "Socket.IO" },
              { label: "Transport", value: "WebSocket, Polling" },
              { label: "Status", value: "Active", isStatus: true },
            ],
          },
        ].map((section) => (
          <div key={section.title} className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-lg bg-primary/10 p-2">
                <section.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-card-foreground">{section.title}</h3>
                <p className="text-xs text-muted-foreground">{section.description}</p>
              </div>
            </div>
            <div className="space-y-3">
              {section.items.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  {'isStatus' in item && item.isStatus ? (
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      <span className="text-sm font-medium text-success">{item.value}</span>
                    </div>
                  ) : (
                    <span className="text-sm font-mono text-card-foreground">{item.value}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Settings;
