// middleware/authValidator.js
import Joi from 'joi';

// ── Strong password ───────────────────────────────────────────
const strongPassword = Joi.string()
  .min(8).max(72)
  .pattern(/[A-Z]/,  'uppercase letter')
  .pattern(/[a-z]/,  'lowercase letter')
  .pattern(/[0-9]/,  'number')
  .pattern(/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/, 'special character')
  .required()
  .messages({
    'string.min':          'Password must be at least 8 characters.',
    'string.max':          'Password must not exceed 72 characters.',
    'string.pattern.name': 'Password must contain at least one {#name}.',
  });


// ── Resident Signup ───────────────────────────────────────────
export const signupSchema = Joi.object({
  full_name:        Joi.string().trim().min(2).max(100).required()
                      .messages({ 'string.empty': 'Full name is required.' }),
  email:            Joi.string().trim().email().lowercase().max(150).required()
                      .messages({ 'string.email': 'A valid email address is required.' }),
  phone_number:     Joi.string().trim().min(7).max(25).required()
                      .messages({ 'string.empty': 'Phone number is required.' }),
  country_code:     Joi.string().optional(),
  flat_number:      Joi.string().trim().min(1).max(50).required()
                      .messages({ 'string.empty': 'Flat number is required.' }),
  password:         strongPassword,
  confirm_password: Joi.any().valid(Joi.ref('password')).required()
                      .messages({ 'any.only': 'Passwords do not match.' }),
});


// ── Vendor Signup ─────────────────────────────────────────────
export const vendorSignupSchema = Joi.object({
  full_name:        Joi.string().trim().min(2).max(100).required()
                      .messages({ 'string.empty': 'Full name is required.' }),
  email:            Joi.string().trim().email().lowercase().max(150).required()
                      .messages({ 'string.email': 'A valid email address is required.' }),
  password:         strongPassword,
  confirm_password: Joi.any().valid(Joi.ref('password')).required()
                      .messages({ 'any.only': 'Passwords do not match.' }),
  shop_name:        Joi.string().trim().min(2).max(100).required()
                      .messages({ 'string.empty': 'Shop name is required.' }),
  shop_category:    Joi.string().trim().min(2).max(50).required()
                      .messages({ 'string.empty': 'Shop category is required.' }),
  description:      Joi.string().trim().max(500).optional().allow(''),
});


// ── Login ─────────────────────────────────────────────────────
export const loginSchema = Joi.object({
  email:    Joi.string().trim().email().lowercase().required(),
  password: Joi.string().required(),
});


// ── Validate middleware ───────────────────────────────────────
export function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const messages = error.details.map((d) => d.message);
      return res.status(400).json({ success: false, errors: messages });
    }
    req.validatedBody = value;
    next();
  };
}