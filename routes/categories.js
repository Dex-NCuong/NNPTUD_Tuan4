var express = require('express');
var router = express.Router();
let { data } = require('../utils/data');
let slugify = require('slugify');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

// Data categories
let categories = [
    {
        "id": 7,
        "name": "Clothes",
        "slug": "clothes",
        "image": "https://i.imgur.com/QkIa5tT.jpeg",
        "creationAt": "2026-02-05T16:51:34.000Z",
        "updatedAt": "2026-02-05T16:51:34.000Z"
    },
    {
        "id": 8,
        "name": "Electronics",
        "slug": "electronics",
        "image": "https://i.imgur.com/ZANVnHE.jpeg",
        "creationAt": "2026-02-05T16:51:35.000Z",
        "updatedAt": "2026-02-05T16:51:35.000Z"
    },
    {
        "id": 9,
        "name": "Furniture",
        "slug": "furniture",
        "image": "https://i.imgur.com/Qphac99.jpeg",
        "creationAt": "2026-02-05T16:51:36.000Z",
        "updatedAt": "2026-02-05T16:51:36.000Z"
    },
    {
        "id": 10,
        "name": "Shoes",
        "slug": "shoes",
        "image": "https://i.imgur.com/qNOjJje.jpeg",
        "creationAt": "2026-02-05T16:51:36.000Z",
        "updatedAt": "2026-02-05T16:51:36.000Z"
    },
    {
        "id": 11,
        "name": "Miscellaneous",
        "slug": "miscellaneous",
        "image": "https://i.imgur.com/BG8J0Fj.jpg",
        "creationAt": "2026-02-05T16:51:37.000Z",
        "updatedAt": "2026-02-05T16:51:37.000Z"
    },
    {
        "id": 13,
        "name": "gargantilla",
        "slug": "gargantilla",
        "image": "https://firebasestorage.googleapis.com/v0/b/pruebasalejandro-597ed.firebasestorage.app/o/gargantilla.jpg?alt=media&token=6bbf8234-5112-4ca8-b130-5e49ed1f3140",
        "creationAt": "2026-02-05T21:09:36.000Z",
        "updatedAt": "2026-02-05T21:09:36.000Z"
    },
    {
        "id": 15,
        "name": "category_B",
        "slug": "category-b",
        "image": "https://pravatar.cc/",
        "creationAt": "2026-02-05T22:04:27.000Z",
        "updatedAt": "2026-02-05T22:04:27.000Z"
    },
    {
        "id": 16,
        "name": "string",
        "slug": "string",
        "image": "https://pravatar.cc/",
        "creationAt": "2026-02-05T22:04:28.000Z",
        "updatedAt": "2026-02-05T22:04:28.000Z"
    },
    {
        "id": 17,
        "name": "Anillos",
        "slug": "anillos",
        "image": "https://firebasestorage.googleapis.com/v0/b/pruebasalejandro-597ed.firebasestorage.app/o/Anillos.jpg?alt=media&token=b7de8064-d4eb-4680-a4e2-ad917838c6c8",
        "creationAt": "2026-02-06T02:40:20.000Z",
        "updatedAt": "2026-02-06T02:40:20.000Z"
    },
    {
        "id": 18,
        "name": "Testing Category",
        "slug": "testing-category",
        "image": "https://placeimg.com/640/480/any",
        "creationAt": "2026-02-06T06:04:54.000Z",
        "updatedAt": "2026-02-06T06:04:54.000Z"
    }
];

// Helper function to get next ID for categories
function getNextCategoryId() {
    if (categories.length === 0) return 1;
    return Math.max(...categories.map(c => c.id)) + 1;
}

/**
 * GET /api/v1/categories
 * Get all categories with optional query by name
 * Query params: ?name=searchTerm
 */
router.get('/', function (req, res, next) {
    let nameQuery = req.query.name ? req.query.name : '';
    
    let result = categories.filter(function (category) {
        return (!category.isDeleted) &&
            category.name.toLowerCase().includes(nameQuery.toLowerCase());
    });
    
    res.status(200).send(result);
});

/**
 * GET /api/v1/categories/slug/:slug
 * Get category by slug
 */
router.get('/slug/:slug', function (req, res, next) {
    let slug = req.params.slug;
    
    let result = categories.find(function (category) {
        return (!category.isDeleted) && category.slug === slug;
    });
    
    if (result) {
        res.status(200).send(result);
    } else {
        res.status(404).send({
            message: "CATEGORY SLUG NOT FOUND"
        });
    }
});

/**
 * GET /api/v1/categories/:id/products
 * Get all products by category ID
 */
router.get('/:id/products', function (req, res, next) {
    let categoryId = parseInt(req.params.id);
    
    // Check if category exists
    let category = categories.find(function (c) {
        return (!c.isDeleted) && c.id === categoryId;
    });
    
    if (!category) {
        return res.status(404).send({
            message: "CATEGORY ID NOT FOUND"
        });
    }
    
    // Filter products by category id
    let products = data.filter(function (product) {
        return (!product.isDeleted) && product.category && product.category.id === categoryId;
    });
    
    res.status(200).send(products);
});

/**
 * GET /api/v1/categories/:id
 * Get category by ID
 */
router.get('/:id', function (req, res, next) {
    let categoryId = parseInt(req.params.id);
    
    let result = categories.find(function (category) {
        return (!category.isDeleted) && category.id === categoryId;
    });
    
    if (result) {
        res.status(200).send(result);
    } else {
        res.status(404).send({
            message: "CATEGORY ID NOT FOUND"
        });
    }
});

/**
 * POST /api/v1/categories
 * Create a new category
 * Body: { name: string, image: string }
 */
router.post('/', function (req, res, next) {
    // Validate required fields
    if (!req.body.name) {
        return res.status(400).send({
            message: "Name is required"
        });
    }
    
    let newCategory = {
        id: getNextCategoryId(),
        name: req.body.name,
        slug: slugify(req.body.name, {
            replacement: '-',
            lower: true,
            locale: 'vi'
        }),
        image: req.body.image || "https://placeimg.com/640/480/any",
        creationAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    categories.push(newCategory);
    res.status(201).send(newCategory);
});

/**
 * PUT /api/v1/categories/:id
 * Update a category by ID
 * Body: { name?: string, image?: string }
 */
router.put('/:id', function (req, res, next) {
    let categoryId = parseInt(req.params.id);
    
    let result = categories.find(function (category) {
        return (!category.isDeleted) && category.id === categoryId;
    });
    
    if (result) {
        let body = req.body;
        
        // Update name and regenerate slug if name changed
        if (body.name) {
            result.name = body.name;
            result.slug = slugify(body.name, {
                replacement: '-',
                lower: true,
                locale: 'vi'
            });
        }
        
        // Update image if provided
        if (body.image) {
            result.image = body.image;
        }
        
        // Update timestamp
        result.updatedAt = new Date().toISOString();
        
        res.status(200).send(result);
    } else {
        res.status(404).send({
            message: "CATEGORY ID NOT FOUND"
        });
    }
});

/**
 * DELETE /api/v1/categories/:id
 * Soft delete a category by ID
 */
router.delete('/:id', function (req, res, next) {
    let categoryId = parseInt(req.params.id);
    
    let result = categories.find(function (category) {
        return category.id === categoryId;
    });
    
    if (result) {
        // Soft delete
        result.isDeleted = true;
        result.updatedAt = new Date().toISOString();
        
        res.status(200).send({
            message: "Category deleted successfully",
            category: result
        });
    } else {
        res.status(404).send({
            message: "CATEGORY ID NOT FOUND"
        });
    }
});

module.exports = router;
