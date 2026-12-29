import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api.js';

const EMPTY = {
  first_name: '', last_name: '', email: '', mobile: '', birth_date: '', gender: 'Male',
  address: '', country_id: '', city_id: '', other_city: '', skill_ids: [],
};

/** Changes an employee from the API into form values. */
const toForm = (employee) => ({
  ...employee,
  birth_date: employee.birth_date ?? '',
  country_id: employee.country?.id ?? '',
  city_id: employee.city?.id ?? '',
  other_city: employee.other_city ?? '',
  skill_ids: employee.skills.map((skill) => skill.id),
});

/** Label, input and error message of one field. */
function Field({ label, name, error, required, children }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      {children}
      {error && <span className="field-error" id={`${name}-error`}>{error}</span>}
    </div>
  );
}

/** Used for both create (/employees/new) and edit (/employees/5/edit). */
export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const back = `/employees${useLocation().state?.back ?? ''}`;
  const formRef = useRef(null);

  const [values, setValues] = useState(EMPTY);
  const [isOtherCity, setIsOtherCity] = useState(false);
  const [lists, setLists] = useState(null); // countries with their cities, and skills
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([api('/countries'), api('/skills'), id && api(`/employees/${id}`)]).then(
      ([countries, skills, employee]) => {
        if (ignore) return;
        if (employee) {
          setValues(toForm(employee));
          setIsOtherCity(Boolean(employee.other_city));
        }
        setLists({ countries, skills });
      },
      (e) => !ignore && setError(e.message),
    );
    return () => { ignore = true; };
  }, [id]);

  useEffect(() => {
    // After a failed save, moves the cursor to the first wrong field
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const set = (changes) => setValues((old) => ({ ...old, ...changes }));

  /** Properties that every input needs. */
  const input = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: (event) => set({ [name]: event.target.value }),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const toggleSkill = (skillId) =>
    set({
      skill_ids: values.skill_ids.includes(skillId)
        ? values.skill_ids.filter((other) => other !== skillId)
        : [...values.skill_ids, skillId],
    });

  async function onSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setErrors({});
    const body = {
      ...values,
      birth_date: values.birth_date || null,
      country_id: Number(values.country_id) || null,
      city_id: isOtherCity ? null : Number(values.city_id) || null,
      other_city: isOtherCity ? values.other_city : '',
    };
    try {
      // The rules are checked on the server, so there is only one copy of them
      await api(id ? `/employees/${id}` : '/employees', { method: id ? 'PUT' : 'POST', body });
      const notice = `${values.first_name.trim()} ${values.last_name.trim()} was ${id ? 'updated' : 'added'}.`;
      navigate(back, { state: { notice } });
    } catch (e) {
      setError(e.message);
      setErrors(e.status === 409 ? { email: e.message } : (e.fields ?? {}));
      setSaving(false);
    }
  }

  const title = id ? 'Edit employee' : 'Add employee';
  if (!lists) {
    return (
      <>
        <h1>{title}</h1>
        {error ? <p className="message error" role="alert">{error}</p> : <p>Loading...</p>}
      </>
    );
  }
  const cities = lists.countries.find((country) => country.id === Number(values.country_id))?.cities ?? [];

  return (
    <>
      <h1>{title}</h1>
      {/* noValidate: the messages come from the server, not from the browser */}
      <form ref={formRef} className="card employee-form" onSubmit={onSubmit} noValidate>
        <Field label="First name" name="first_name" error={errors.first_name} required>
          <input {...input('first_name')} maxLength={20} required />
        </Field>
        <Field label="Last name" name="last_name" error={errors.last_name} required>
          <input {...input('last_name')} maxLength={20} required />
        </Field>
        <Field label="Email" name="email" error={errors.email} required>
          <input {...input('email')} type="email" maxLength={100} required />
        </Field>
        <Field label="Mobile number" name="mobile" error={errors.mobile} required>
          <input {...input('mobile')} type="tel" maxLength={10} required />
        </Field>
        <Field label="Date of birth" name="birth_date" error={errors.birth_date}>
          <input {...input('birth_date')} type="date" />
        </Field>
        <fieldset>
          <legend>Gender</legend>
          {['Male', 'Female', 'Other'].map((gender) => (
            <label key={gender}>
              <input
                type="radio"
                name="gender"
                checked={values.gender === gender}
                onChange={() => set({ gender })}
              />
              {gender}
            </label>
          ))}
        </fieldset>
        <Field label="Country" name="country_id" error={errors.country_id}>
          {/* A city belongs to one country, so a new country clears the city */}
          <select {...input('country_id')} onChange={(e) => set({ country_id: e.target.value, city_id: '' })}>
            <option value="">Select a country</option>
            {lists.countries.map(({ id: value, name }) => <option key={value} value={value}>{name}</option>)}
          </select>
        </Field>
        <Field label="City" name={isOtherCity ? 'other_city' : 'city_id'} error={errors.other_city ?? errors.city_id}>
          {isOtherCity ? (
            <input {...input('other_city')} maxLength={50} />
          ) : (
            <select {...input('city_id')} disabled={cities.length === 0}>
              <option value="">Select a city</option>
              {cities.map(({ id: value, name }) => <option key={value} value={value}>{name}</option>)}
            </select>
          )}
          <label className="check">
            <input type="checkbox" checked={isOtherCity} onChange={(e) => setIsOtherCity(e.target.checked)} />
            Other city
          </label>
        </Field>
        <div className="wide">
          <Field label="Address" name="address" error={errors.address}>
            <textarea {...input('address')} rows={3} maxLength={250} />
          </Field>
        </div>
        <fieldset className="wide">
          <legend>Skills</legend>
          {lists.skills.map((skill) => (
            <label key={skill.id}>
              <input type="checkbox" checked={values.skill_ids.includes(skill.id)} onChange={() => toggleSkill(skill.id)} />
              {skill.name}
            </label>
          ))}
        </fieldset>
        {error && <p className="message error wide" role="alert">{error}</p>}
        <div className="actions wide">
          <button className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          <Link className="button" to={back}>Cancel</Link>
        </div>
      </form>
    </>
  );
}
