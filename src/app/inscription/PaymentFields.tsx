
"use client";

import { useState } from "react";

type PaymentMethodOption = {
  value: string;
  label: string;
  details: string[];
};

type Props = {
  methods: PaymentMethodOption[];
};

export default function PaymentFields({ methods }: Props) {
  const [selectedMethod, setSelectedMethod] = useState(
    methods[0]?.value ?? ""
  );

  const selected = methods.find(
    (method) => method.value === selectedMethod
  );

  if (methods.length === 0) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Aucun moyen de paiement n'est configuré pour cette session.
        Veuillez contacter l'administration de NEXA Academy.
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal outline-none focus:border-[#075B48]";

  return (
    <div className="space-y-5 border-t border-[#e5dfd0] pt-6">
      <div>
        <h3 className="text-xl font-bold text-[#075B48]">
          Informations de paiement
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#718078]">
          Choisissez votre moyen de paiement et indiquez les
          informations de la personne qui a effectué le paiement.
          Votre paiement sera vérifié par notre administration.
        </p>
      </div>

      <label className="block text-sm font-semibold text-[#263D35]">
        Moyen de paiement *
        <select
          name="paymentMethod"
          value={selectedMethod}
          onChange={(event) => setSelectedMethod(event.target.value)}
          required
          className={inputClass}
        >
          {methods.map((method) => (
            <option key={method.value} value={method.value}>
              {method.label}
            </option>
          ))}
        </select>
      </label>

      {selected && (
        <div className="rounded-xl border border-[#e5dfd0] bg-[#F8F6EF] p-4">
          <p className="font-semibold text-[#075B48]">
            Informations pour effectuer le paiement — {selected.label}
          </p>

          <div className="mt-3 space-y-2 text-sm text-[#263D35]">
            {selected.details.map((detail, index) => (
              <p key={index}>{detail}</p>
            ))}
          </div>
        </div>
      )}

      <label className="block text-sm font-semibold text-[#263D35]">
        Nom complet de la personne qui a payé *
        <input
          name="payerName"
          required
          minLength={3}
          maxLength={150}
          placeholder="Nom et prénom du payeur"
          className={inputClass}
        />
      </label>

      {(selectedMethod === "MONCASH" ||
        selectedMethod === "NATCASH") && (
        <label className="block text-sm font-semibold text-[#263D35]">
          Numéro de téléphone du payeur *
          <input
            name="payerPhone"
            type="tel"
            required
            minLength={8}
            maxLength={25}
            placeholder="Ex. 3341-9648"
            className={inputClass}
          />
        </label>
      )}

      <label className="block text-sm font-semibold text-[#263D35]">
        Référence de la transaction
        {selectedMethod !== "BANK_TRANSFER" && " *"}
        <input
          name="transactionReference"
          required={selectedMethod !== "BANK_TRANSFER"}
          maxLength={150}
          placeholder={
            selectedMethod === "BANK_TRANSFER"
              ? "Référence si disponible"
              : "Numéro ou référence de la transaction"
          }
          className={inputClass}
        />
        {selectedMethod === "BANK_TRANSFER" && (
          <span className="mt-2 block text-xs font-normal text-[#718078]">
            Facultatif : renseignez cette information si elle
            figure sur votre reçu de transfert.
          </span>
        )}
      </label>

      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
        <strong>Important :</strong> après votre inscription,
        votre paiement restera en attente de vérification.
        L'administration confirmera votre inscription après
        validation du paiement.
      </div>
    </div>
  );
}
