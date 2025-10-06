import { Document, Query } from "mongoose";

export type QueryParams = Record<string, string | string[] | undefined>;

export class APIFeatures<T extends Document> {
  public query: Query<T[], T>;
  public queryString: QueryParams;

  constructor(query: Query<T[], T>, queryString: QueryParams) {
    (this.query = query), (this.queryString = queryString);
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFelds = ["page", "fields", "limit", "sort"];
    excludedFelds.forEach((e) => delete queryObj[e]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(
      /\b(gte|gt|lte|lt|ne|in)\b/g,
      (match) => `$${match}`
    );

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.toString().split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("created_at");
    }
    return this;
  }

  limitingFields() {
    if (this.queryString.fields) {
      const Fields = this.queryString.fields.toString().split(",").join(" ");
      this.query = this.query.select(Fields);
    } else {
      this.query = this.query.select("-__v");
    }
    return this;
  }

  paginate() {
    const page = parseInt(
      Array.isArray(this.queryString.page)
        ? this.queryString.page[0] ?? "1"
        : this.queryString.page ?? "1",
      10
    );

    const limit = parseInt(
      Array.isArray(this.queryString.limit)
        ? this.queryString.limit[0] ?? "20"
        : this.queryString.limit ?? "20",
      10
    );

    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);

    return this;
  }
}
