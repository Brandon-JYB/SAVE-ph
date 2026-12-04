/*  ---------- COMPONENTS/ACTIONS ----------  */
import Checkbox from "../../components/actions/Checkbox";

export default function PrivacyNotice({
    id = "privacyAgreed",
    checked,
    onChange,
    error,
    purpose = "volunteer coordination",
}) {
    return (
        <div className="reg-privacy">
            <p className="reg-privacy__text">
                <strong>Data Privacy Notice (RA 10173):</strong> Save Philippines (SavePH) collects your
                personal and contact details solely for {purpose}, email verification, and student-farm
                safety coordination. Your data will never be sold or shared with unauthorized third parties.
            </p>

            <Checkbox
                id={id}
                name={id}
                className="reg-check"
                checked={checked}
                onCheckedChange={onChange}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
            >
                I have read and agree to the SavePH Data Privacy Notice.
            </Checkbox>

            {error && (
                <p className="reg-error" id={`${id}-error`} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}