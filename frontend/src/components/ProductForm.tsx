import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import type { Product, ProductCreate } from '../types/product';

type ProductFormProps = {
  product?: Product | null;
  onSubmit: (data: ProductCreate) => void;
  onCancel: () => void;
};

const validationSchema = Yup.object({
  name: Yup.string().required('Name is required').min(2, 'Name must be at least 2 characters'),
  description: Yup.string(),
  price: Yup.number().required('Price is required').min(0, 'Price must be positive'),
  stock: Yup.number().required('Stock is required').min(0, 'Stock must be positive').integer('Stock must be a whole number'),
});

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const initialValues: ProductCreate = {
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    stock: product?.stock || 0,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm"
        onClick={onCancel}
      ></div>

      {/* Modal */}
      <div className="relative w-full max-w-md transform transition-all">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="relative px-6 pt-6 pb-4">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {product ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                onClick={onCancel}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-gray-500 text-sm mt-1">
              {product ? 'Update the product details below' : 'Fill in the details for your new product'}
            </p>
          </div>

          {/* Form */}
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={(values) => onSubmit(values)}
            enableReinitialize
          >
            {({ isSubmitting, errors, touched }) => (
              <Form className="px-6 pb-6">
                {/* Name Field */}
                <div className="mb-4">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name
                  </label>
                  <Field
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter product name"
                    className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white transition-all ${
                      errors.name && touched.name
                        ? 'border-red-300 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  />
                  <ErrorMessage name="name" component="p" className="mt-2 text-sm text-red-500" />
                </div>

                {/* Description Field */}
                <div className="mb-4">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <Field
                    as="textarea"
                    id="description"
                    name="description"
                    rows={3}
                    placeholder="Enter product description (optional)"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white hover:border-gray-300 transition-all resize-none"
                  />
                </div>

                {/* Price & Stock Row */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                      Price ($)
                    </label>
                    <Field
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white transition-all ${
                        errors.price && touched.price
                          ? 'border-red-300 focus:ring-red-500/50 focus:border-red-500'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    />
                    <ErrorMessage name="price" component="p" className="mt-2 text-sm text-red-500" />
                  </div>
                  <div>
                    <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-2">
                      Stock
                    </label>
                    <Field
                      id="stock"
                      name="stock"
                      type="number"
                      min="0"
                      placeholder="0"
                      className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white transition-all ${
                        errors.stock && touched.stock
                          ? 'border-red-300 focus:ring-red-500/50 focus:border-red-500'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    />
                    <ErrorMessage name="stock" component="p" className="mt-2 text-sm text-red-500" />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 transition-all duration-200"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </span>
                    ) : (
                      product ? 'Update Product' : 'Create Product'
                    )}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
}
