// db_compat.hpp
#pragma once
#include <pqxx/pqxx>
#include <utility>

template <typename... Args>
pqxx::result exec_p(pqxx::transaction_base& txn, const char* query, Args&&... args) {
#if PQXX_VERSION_MAJOR >= 8
    return txn.exec(query, pqxx::params{std::forward<Args>(args)...});
#else
    return txn.exec_params(query, std::forward<Args>(args)...);
#endif
}

template <typename... Args>
pqxx::result execParams(pqxx::transaction_base& txn, const std::string& sql, Args&&... args) {
#if defined(PQXX_VERSION_MAJOR) && PQXX_VERSION_MAJOR >= 8
    return txn.exec(sql, pqxx::params{std::forward<Args>(args)...});
#else
    return txn.exec_params(sql, std::forward<Args>(args)...);
#endif
}