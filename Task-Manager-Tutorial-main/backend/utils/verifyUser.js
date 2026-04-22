/*import { errorHandler } from "./error.js"
import jwt from "jsonwebtoken"

export const verifyToken = (req, res, next) => {
  const token = req.cookies.access_token

  if (!token) {
    return next(errorHandler(401, "Unauthorized"))
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return next(errorHandler(401, "Unauthorized"))
    }

    req.user = user

    next()
  })
}

export const adminOnly = (req, res, next) => {
  const token = req.cookies.access_token

  if (!token) {
    return next(errorHandler(401, "Unauthorized"))
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return next(errorHandler(401, "Unauthorized"))
    }

    req.user = user

    console.log(req.user)

    if (req.user && req.user.role === "admin") {
      next()
    } else {
      return next(errorHandler(403, "Access Denied, admin only!"))
    }
  })
}*/
import { errorHandler } from "./error.js"
import jwt from "jsonwebtoken"

export const verifyToken = (req, res, next) => {
  try {
    // 🔥 TAKE TOKEN FROM HEADER (PRIMARY)
    let token = req.headers.authorization

    // 👉 format: "Bearer eyJhbGciOiJIUzI1Ni..."
    if (token && token.startsWith("Bearer ")) {
      token = token.split(" ")[1]
    }

    // 🔥 FALLBACK (IF HEADER NOT FOUND)
    if (!token && req.cookies.access_token) {
      token = req.cookies.access_token
    }

    console.log("FINAL TOKEN:", token) // ✅ DEBUG

    if (!token) {
      return next(errorHandler(401, "Unauthorized - No Token"))
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) {
        return next(errorHandler(401, "Invalid Token"))
      }

      req.user = user
      next()
    })
  } catch (error) {
    return next(errorHandler(401, "Unauthorized"))
  }
}

export const adminOnly = (req, res, next) => {
  verifyToken(req, res, (err) => {
    if (err) return next(err)

    if (req.user && req.user.role === "admin") {
      next()
    } else {
      return next(errorHandler(403, "Access Denied, admin only!"))
    }
  })
}
