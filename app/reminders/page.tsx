"use client";
import { useEffect, useState } from "react";
import { Bell, Send, RefreshCw, Check } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function RemindersPage() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const runAutoReminders = async () => {
    setRunning(true);
    setResult(null);
    const res = await fetch("/api/reminders");
    const data = await res.json();
    setResult(data);
    setRunning(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Recordatorios</h2>
        <p className="text-slate-500 mt-1">Gestión de recordatorios por WhatsApp</p>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
            <Bell className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Recordatorios automáticos</h3>
            <p className="text-sm text-slate-500">Envía recordatorios a todos los inquilinos con pagos próximos (5 días) y contratos por vencer (30 días)</p>
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-600 space-y-2">
          <p className="font-medium text-slate-700">¿Qué hace este recordatorio?</p>
          <ul className="space-y-1 list-disc list-inside text-slate-500">
            <li>Notifica al inquilino sobre su pago próximo</li>
            <li>Te notifica a ti sobre cobros próximos</li>
            <li>Alerta a ambas partes cuando un contrato va a vencer</li>
          </ul>
        </div>

        <button
          className="btn-primary flex items-center gap-2"
          onClick={runAutoReminders}
          disabled={running}
        >
          {running ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {running ? "Enviando recordatorios..." : "Enviar recordatorios ahora"}
        </button>

        {result && (
          <div className="bg-green-50 border border-green-100 rounded-xl p-4">
            <div className="flex items-center gap-2 text-green-700 font-medium mb-2">
              <Check className="w-4 h-4" />
              Proceso completado
            </div>
            <div className="text-sm text-green-600 space-y-1">
              <p>✓ {result.payments} recordatorio(s) de pago enviados</p>
              <p>✓ {result.contracts} recordatorio(s) de contrato enviados</p>
              {result.errors > 0 && <p className="text-red-500">✗ {result.errors} error(es)</p>}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="font-semibold text-slate-900 mb-4">Configuración de WhatsApp</h3>
        <div className="space-y-3 text-sm">
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="font-medium text-blue-800 mb-2">Para activar WhatsApp real (Twilio):</p>
            <ol className="list-decimal list-inside text-blue-700 space-y-1">
              <li>Crea una cuenta en <strong>twilio.com</strong></li>
              <li>Activa el Sandbox de WhatsApp</li>
              <li>Configura <code className="bg-blue-100 px-1 rounded">TWILIO_ACCOUNT_SID</code></li>
              <li>Configura <code className="bg-blue-100 px-1 rounded">TWILIO_AUTH_TOKEN</code></li>
              <li>Configura <code className="bg-blue-100 px-1 rounded">OWNER_WHATSAPP</code> con tu número</li>
            </ol>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 text-slate-600">
            <p className="font-medium text-slate-700 mb-1">Modo simulación activo</p>
            <p>Los recordatorios se registran en consola mientras no esté configurado Twilio. Los mensajes de los inquilinos incluyen número de local, monto y fecha de pago.</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-slate-900 mb-2">Automatización programada</h3>
        <p className="text-sm text-slate-500 mb-4">Para enviar recordatorios automáticamente todos los días, configura un cron job que llame a:</p>
        <div className="bg-slate-900 rounded-xl p-4">
          <code className="text-green-400 text-sm">GET /api/reminders</code>
          <p className="text-slate-400 text-xs mt-2">Ejemplo cron (diario 9am): <span className="text-slate-300">0 9 * * * curl https://tu-dominio.com/api/reminders</span></p>
        </div>
      </div>
    </div>
  );
}
